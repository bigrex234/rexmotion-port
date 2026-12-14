import os

from flask import Flask, render_template

static_folder = None if os.getenv("VERCEL") else "public/static"
app = Flask(__name__, static_folder=static_folder, static_url_path="/static")


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/work")
def work():
    return render_template("index.html", anchor="work")


@app.route("/about")
def about():
    return render_template("index.html", anchor="about")


@app.route("/contact")
def contact():
    return render_template("index.html", anchor="contact")


@app.errorhandler(404)
def not_found(_error):
    return render_template("index.html"), 404


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
