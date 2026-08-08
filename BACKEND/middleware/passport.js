const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;

const JwtStrategy = require("passport-jwt").Strategy;
const ExtractJwt = require("passport-jwt").ExtractJwt;

const bcrypt = require("bcryptjs");

const User = require("../models/User");


// ===============================
// LOCAL STRATEGY - LOGIN
// ===============================

passport.use(
    new LocalStrategy(
        {
            usernameField: "email",
            passwordField: "password"
        },

        async (email, password, done) => {

            try {

                const user = await User.findOne({
                    email: email
                });

                if (!user) {

                    return done(null, false, {
                        message: "User not found"
                    });

                }

                const isPasswordCorrect =
                    await bcrypt.compare(
                        password,
                        user.password
                    );

                if (!isPasswordCorrect) {

                    return done(null, false, {
                        message: "Wrong password"
                    });

                }

                return done(null, user);

            } catch (error) {

                return done(error);
            }
        }
    )
);


// ===============================
// JWT STRATEGY - PROTECTED ROUTES
// ===============================

passport.use(
    new JwtStrategy(
        {
            jwtFromRequest:
                ExtractJwt.fromAuthHeaderAsBearerToken(),

            secretOrKey:
                process.env.JWT_SECRET
        },

        async (payload, done) => {

            try {

                const user = await User.findById(
                    payload.id
                );

                if (!user) {

                    return done(null, false);
                }

                return done(null, user);

            } catch (error) {

                return done(error, false);
            }
        }
    )
);


module.exports = passport;