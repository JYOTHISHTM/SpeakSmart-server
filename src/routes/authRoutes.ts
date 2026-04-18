import { Router } from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";

const router = Router();
const client = new OAuth2Client();

router.post("/google", async (req, res) => {
  try {
    const { access_token } = req.body;

    const ticket = await client.getTokenInfo(access_token);

    // fetch profile
    const response = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    const profile = await response.json();

    const user = {
      email: profile.email,
      firstName: profile.given_name,
      lastName: profile.family_name,
      picture: profile.picture,
      provider: "google",
    };

    const token = jwt.sign(user,process.env.JWT_SECRET as string, { expiresIn: "7d" });

    res.json({ success: true, token, user });
  } catch (err) {
    res.status(400).json({ success: false });
  }
});

export default router;