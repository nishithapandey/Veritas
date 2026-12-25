import json
import time
import uuid
from pathlib import Path

import httpx

base = "http://127.0.0.1:8010/api/v1"


def user(role, org="sandbox"):
    c = httpx.Client(base_url=base, timeout=40)
    res = c.post(
        "/login",
        json={"email": role + "@" + org + ".test", "password": "Inspect-Local-42"},
    )
    c.headers["Authorization"] = "Bearer " + res.json()["token"]
    return c


def run():
    submit = user("contributor")
    review = user("reviewer")
    other = user("auditor", "studio")

    def upload(p, license, previous=""):
        ctx = dict(
            title=p.name,
            source="Veritas fixture",
            brand="Studio",
            region="US",
            channel="Web",
            purpose="Testing",
            campaign="Demo",
            audience="Adult",
            ai="Unknown" if p.suffix == ".wav" else "No",
            license=license,
            owner="Studio",
            restrictions="None",
            voice="No speech",
        )
        res = submit.post(
            "/reviews",
            data=dict(
                context=json.dumps(ctx), key=str(uuid.uuid4()), previous=previous
            ),
            files={"media": (p.name, p.read_bytes())},
        )
        assert res.status_code == 202, (p, res.text)
        path = "/reviews/" + res.json()["id"]
        for _ in range(90):
            r = review.get(path).json()
            if r["status"] not in ["PROCESSING", "QUEUED"]:
                break
            time.sleep(0.5)
        print(p, r["status"], r["data"].get("effective"), flush=True)
        assert r["status"] == "COMPLETE"
        return path, r

    for p in sorted(Path("fixtures").glob("*.*")):
        if p.suffix not in [".jpg", ".png", ".webp", ".mp4", ".webm", ".mp3", ".wav"]:
            continue
        path, r = upload(p, {".png": "Denied", ".wav": "Owned"}.get(p.suffix, "Owned"))
        assert other.get(path).status_code == 404

        def act(k, code=200, f="", client=review):
            res = client.post(
                path + "/actions",
                json=dict(
                    revision=r["revision"],
                    action=k,
                    reason="Synthetic fixture verification",
                    confirm=True,
                    finding=f,
                ),
            )
            assert res.status_code == code, (res.text, k)

        if p.suffix == ".png":
            act("APPROVED", 409)
            act("Resolve", 409, "policy/R01")
            act("CHANGES_REQUESTED")
            path, r = upload(p, "Owned", r["id"])
            assert r["version"] == 2
            act("BLOCKED")
        if p.suffix == ".wav":
            act("APPROVED", 403, client=submit)
            act("APPROVED", 409)
            act("Resolve", 200, "policy/R04")
            act("APPROVED", 409)
            r = review.get(path).json()
            act("APPROVED")
            d = review.get(path + "/report").json()["data"]
            assert (
                d["original"]["recommendation"] == "FLAG"
                and d["effective"]["recommendation"] == "GO"
                and d["decision"] == "APPROVED"
            )
    path, r = upload(Path("fixtures/rings.jpg"), "Licensed")
    act("Resolve", 409, "policy/R03")
    act("APPROVED", 409)
    assert review.get("/audit").json()
    admin = user("admin")
    assert review.get("/settings").status_code == 403
    assert submit.get("/references").status_code == 403
    cfg = admin.get("/settings").json()
    p = cfg["policies"][-1]
    assert admin.post("/policies/preview", json=p).status_code == 200
    assert admin.post("/policies/draft", json=p).status_code == 200
    ref = uuid.uuid4().hex
    info = dict(
        kind="Trademark",
        name=ref,
        origin="Synthetic",
        license="Test only",
        purpose="Different campaign",
        channel="Web",
        region="US",
        expiry="2099-01-01",
        consent=True,
    )
    img = Path("fixtures/rings.jpg")
    res = admin.post(
        "/references",
        data={"info": json.dumps(info)},
        files={"media": (img.name, img.read_bytes())},
    )
    assert res.status_code == 200, res.text
    rid = next(
        x["id"] for x in admin.get("/references").json() if x["info"]["name"] == ref
    )
    path, r = upload(img, "Owned")
    assert any(
        x["id"] == "Trademark" and x["risk"] == 65 for x in r["data"]["findings"]
    )
    assert admin.post("/references/" + rid + "/Withdraw").status_code == 200
    assert not review.get(path).json()["current"]
    path, r = upload(img, "Owned")
    assert admin.post("/policies/publish", json=p).status_code == 200
    act("APPROVED", 409)
    assert not review.get(path).json()["current"]
    print("Passed")


if __name__ == "__main__":
    run()
