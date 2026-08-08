const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const passport = require("../middleware/passport");

const User = require("../models/User");

const router = express.Router();


// =================================
// SIGNUP
// =================================

router.post("/signup", async (req, res) => {

    try {

        const {
            name,
            email,
            password
        } = req.body;


        // Check if user already exists

        const existingUser =
            await User.findOne({ email });

        if (existingUser) {

            return res.status(400).json({
                message: "User already exists"
            });

        }


        // Hash password

        const hashedPassword =
            await bcrypt.hash(password, 10);


        // Create user

        const user = await User.create({

            name: name,

            email: email,

            password: hashedPassword

        });


        res.status(201).json({

            message: "Signup successful",

            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }

        });


    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });

    }

});


// =================================
// LOGIN
// =================================

router.post(
    "/login",

    passport.authenticate("local", {
        session: false
    }),

    (req, res) => {

        const token = jwt.sign(

            {
                id: req.user._id
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "1d"
            }

        );


        res.json({

            message: "Login successful",

            token: token,

            user: {

                id: req.user._id,

                name: req.user.name,

                email: req.user.email

            }

        });

    }
);


module.exports = router;