const express = require("express");

const router = express.Router();

router.post("/register", (req, res) => {
    console.log(req.body);
    const { full_name , cin, password, email  } = req.body;

    res.json({ full_name, cin, password, email });
});

module.exports = router;
