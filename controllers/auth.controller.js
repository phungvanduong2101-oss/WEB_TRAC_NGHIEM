// controllers/auth.controller.js 
const db = require("../models");
const { OAuth2Client } = require("google-auth-library");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID); 

exports.googleLogin = async (req, res) => {
  const { token } = req.body;

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    let user = await db.User.findOne({
      where: { google_id: payload.sub }
    });

    if (!user) {
      user = await db.User.create({
        google_id: payload.sub,
        email: payload.email,
        display_name: payload.name,
        role: 'user',
        created_at: new Date(),
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản của bạn đã bị khóa'
      });
    }

    req.session.user = {
      id: user.id,
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      avatar: payload.picture,
      role: user.role, 
      status: user.status
    };

    res.json({ success: true, role: user.role });

  } catch (err) {
    console.error(err);
    res.status(401).json({ success: false });
  }
};