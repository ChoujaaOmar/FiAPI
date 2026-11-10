class Send {
    static res(
        res,
        {
            status = 200,
            success = true,
            message = null,
            data = null,
            meta = null,
        },
    ) {
        const body = { success };

        if (message) body.message = message;
        if (data) body.data = data;
        if (meta) body.meta = meta;
        return res.status(status).json(body);
    }
}

module.exports = Send;
