class Jebaited {
    constructor(token) {
        this.token = "";
        this.getPoints = (user) => {
            return new Promise((resolve, reject) => {
                this.checkScope("addPoints").then(() => {
                    if (!this.checkUsername(user)) {
                        reject("Invalid username");
                        return;
                    }
                    fetch(`https://api.jebaited.net/getPoints/${this.token}/${user}`)
                        .then(response => response.text().then((text) => {
                            if (response.status !== 200) {
                                reject("Error:" + text);
                                return;
                            }
                            resolve(text);
                        })).catch((err) => {
                        reject("Error: " + err);
                    });
                }).catch(reject);
            });
        };
        this.addPoints = (user, points) => {
            return new Promise((resolve, reject) => {
                this.checkScope("addPoints").then(() => {
                    if (!this.checkUsername(user)) {
                        reject("Invalid username");
                        return;
                    }
                    fetch(`https://api.jebaited.net/addPoints/${this.token}/${user}/${points}`)
                        .then(response => response.text().then((text) => {
                            if (response.status !== 200) {
                                reject("Error:" + text);
                                return;
                            }
                            resolve(true);
                        })).catch((err) => {
                        reject("There was a problem with points get: " + err);
                    });
                }).catch(reject);
            });
        };
        this.addPointsBulk = (users) => {
            return new Promise((resolve, reject) => {
                this.checkScope("addPoints").then(() => {
                    fetch(`https://api.jebaited.net/addPoints/${this.token}/bulk`, {
                        "method": "POST",
                        "body": JSON.stringify(users)
                    }).then(response => response.text()
                        .then((text) => {
                            if (response.status !== 200) {
                                reject("Error:" + text);
                                return;
                            }
                            resolve(true);
                        })).catch((err) => {
                        reject("Couldn't add points: " + err);
                    });
                }).catch(reject);
            });
        };
        this.sayMessage = (message) => {
            return new Promise((resolve, reject) => {
                this.checkScope("botMsg").then(() => {
                    if (message.startsWith("/w") || message.startsWith("/msg")) {
                        reject("Bot cannot send direct messages");
                        return;
                    }
                    fetch(`https://api.jebaited.net/botMsg/${this.token}/`, {
                        method: "post",
                        body: JSON.stringify({message: message})
                    }).then(response => response.text()
                        .then((text) => {
                            if (response.status !== 200) {
                                reject("Error:" + text);
                                return;
                            }
                            resolve(true);
                        })).catch((err) => {
                        reject("Error: " + err);
                    });
                }).catch(reject);
            });
        };
        this.getActivities = (types, after, before, grabAll = 0, limit = 500, minCheer = 0, minHost = 0, minSub = 0, minTip = 0) => {
            return new Promise(((resolve, reject) => {
                let url = `https://api.jebaited.net/getActivities/${this.token}`;
                let params = [
                    ['after', after.toISOString()],
                    ['before', before.toISOString()],
                    ['grabAll', grabAll.toString()],
                    ['limit', Math.max(limit, 500).toString()],
                    ['minCheer', minCheer.toString()],
                    ['minHost', minHost.toString()],
                    ['minSub', minSub.toString()],
                    ['minTip', minTip.toString()]
                ];
                for (let i in types) {
                    params.push(['types', types[i]])
                }
                fetch(`${url}?` + new URLSearchParams(params)).then(response => response.json().then(resolve)).catch(reject)
            }))
        }


        this.token = token;
    }

    checkScope(scopeToCheck) {
        return new Promise((resolve, reject) => {
            this.getAvailableScopes().then((scopes) => {
                const missingScopes = !scopes.includes(scopeToCheck);
                if (missingScopes) {
                    reject({"error": "Missing token scope: " + scopeToCheck});
                    return;
                } else {
                    resolve({"message": "all good"});
                }
            }).catch(reject);
        });
    }

    getAvailableScopes() {
        return new Promise((resolve, reject) => {
            if (!this.token.match(/^[a-zA-Z0-9]{24}$/)) {
                reject({"error": "Invalid token"});
                return;
            }
            if (typeof this.tokenScopes !== "undefined") {
                resolve(this.tokenScopes);
                return;
            }

            fetch(`https://api.jebaited.net/validateToken/${this.token}`)
                .then(response => response.json()
                    .then((data) => {
                        if (response.status !== 200) {
                            reject(data);
                            return;
                        }
                        if (data.error) {
                            reject(data.error);
                            return;
                        }
                        this.tokenScopes = data.scopes;
                        resolve(data.scopes);
                    }).catch(err => {
                        reject(err);
                    })).catch(err => {
                reject(err);
            });
        });
    }

    checkUsername(user) {
        return user.match(/^[\w]{4,25}$/) !== null;
    }
}

//# sourceMappingURL=temp.js.map
