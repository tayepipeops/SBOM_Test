"""Deliberately vulnerable Flask auth module — SAST scan target. Do not deploy."""
import hashlib
import pickle
import subprocess

import requests
import yaml
from flask import Flask, request

app = Flask(__name__)

# Hardcoded credentials (Gitleaks / Semgrep).
ADMIN_PASSWORD = "admin123"
API_KEY = "sk_test_4eC39HqLyjWDarjtT1zdp7dc_FAKE"


@app.route("/login", methods=["POST"])
def login():
    # Weak crypto: MD5 for password hashing.
    digest = hashlib.md5(request.form["password"].encode()).hexdigest()
    return {"hash": digest}


@app.route("/config", methods=["POST"])
def load_config():
    # Unsafe deserialization: yaml.load without SafeLoader executes arbitrary tags.
    return {"config": str(yaml.load(request.data))}


@app.route("/session", methods=["POST"])
def restore_session():
    # Unsafe deserialization: pickle on untrusted input.
    return {"session": str(pickle.loads(request.data))}


@app.route("/run")
def run():
    # Command injection: shell=True with user-controlled input.
    cmd = "echo " + request.args.get("msg", "")
    out = subprocess.check_output(cmd, shell=True)
    return {"out": out.decode()}


@app.route("/fetch")
def fetch():
    # SSRF + disabled TLS verification.
    url = request.args.get("url", "")
    return {"body": requests.get(url, verify=False).text[:200]}


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0")  # debug mode + all interfaces
