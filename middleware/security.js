export function rateLimit({ windowMs, max }) {
    const hits = new Map(); // ip -> { count, resetAt }

    return (req, res, next) => {
        const now = Date.now();
        let entry = hits.get(req.ip);

        if (!entry || entry.resetAt <= now) {

           entry =  {
                count: 0,
                resetAt: now + windowMs
            };
            hits.set(req.ip, entry);
        }
        entry.count++;

        if (entry.count > max){
            res.status(429).json({error : "Too Many Attempts, try later"});
            return;
        }
        next();
    };
}


export function checkOrigin(allowedOrigin) {
    return (req, res, next) => {
        const origin = req.get("Origin");
        const changesData = !["GET", "HEAD", "OPTIONS"].includes(req.method);

        // 1. if changesData is true, AND origin exists, AND origin is not allowedOrigin:
        //    send 403 with { error: "Bad origin" }, and stop

        if (changesData && origin && origin !== allowedOrigin){
            res.status(403).json({error : "Bad Origin"})
            return;
        }
        next();
        // 2. otherwise continue
    };
}