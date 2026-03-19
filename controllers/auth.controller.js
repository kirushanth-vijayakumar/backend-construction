const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User, Notification,TradesmanProfile,sequelize} = require("../models");
const { getIo } = require("../socket");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const { Op,Sequelize } = require("sequelize");
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });

    // 1️⃣ User not found
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 2️⃣ Check status
    if (user.status !== "active") {
      return res.status(403).json({
        message: "Your account is blocked. Please contact admin."
      });
    }

    // 3️⃣ Check password
    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      const attempts = user.login_failed_attempts + 1;

      // 4️⃣ Block account after 3 failed attempts
      if (attempts >= 3) {
        await user.update({
          login_failed_attempts: attempts,
          status: "blocked"
        });

        return res.status(403).json({
          message: "Account blocked due to multiple failed login attempts"
        });
      }

      // 5️⃣ Update failed attempts
      await user.update({
        login_failed_attempts: attempts
      });

      return res.status(401).json({
        message: `Invalid password. ${3 - attempts} attempts left`
      });
    }

    // 6️⃣ Password correct → reset failed attempts
    await user.update({
      login_failed_attempts: 0
    });

    // 7️⃣ Create JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // 8️⃣ Set cookie
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: false // production-ல் true
    });

    res.json({
      message: "Login Successfully",
      role: user.role
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.register = async (req, res) => {
  try {
    const {  email, password, role,phone_number,first_name, last_name } = req.body;

    // 1️⃣ Validation
    if (!phone_number || !email || !password||!first_name||!last_name) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    // 2️⃣ Email check
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    // 3️⃣ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4️⃣ Image path (optional)
    let profileImage = null;
    if (req.file) {
      profileImage = `/uploads/profile/${req.file.filename}`;
    }

    // 5️⃣ Create user
    const user = await User.create({
      name:first_name+" "+last_name,
      first_name,
      last_name,
      phone_number,
      email,
      password: hashedPassword,
      role: role || "customer",
      profile_image: profileImage,
      status: "active",
      login_failed_attempts: 0
    });

     // Create notification in DB
    const notification = await Notification.create({
      title:"user_registered",
      type: "admin",
      message: `New user registered: ${user.name} (${user.email})`,
      userId: user.id,
      targetRole:"admin"
    });

    // Emit real-time notification to admin
    const io = getIo();
    io.to("adminRoom").emit("newNotification", notification);

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile_image: user.profile_image
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.forgotPass = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 6 digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();

    // OTP expiry – 10 minutes
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    await user.update({
      reset_otp: otp,
      reset_otp_expires: Sequelize.literal("NOW() + INTERVAL 3 MINUTE")
    });

    const emailTemplate = `
      <h3>Password Reset OTP</h3>
      <p>Your OTP is:</p>
      <h2>${otp}</h2>
      <p>This OTP is valid for 10 minutes.</p>
    `;

    await sendEmail(user.email, "Password Reset OTP", emailTemplate);

    res.json({ message: "OTP sent to your email" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
 exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Find user with valid OTP
    const user = await User.findOne({
      where: {
        email,
        reset_otp: otp,
        reset_otp_expires: { [Op.gt]: new Date() }, // not expired
      },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // OTP is valid, clear OTP fields
    user.reset_otp = null;
    user.reset_otp_expires = null;
    await user.save();

    res.json({ message: "OTP verified successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
exports.resetPassword = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    await user.update({
      password: hashedPassword,
      login_failed_attempts: 0,
      status: "active",
      reset_otp: null,
      reset_otp_expires: null
    });

    res.json({ message: "Password reset successful" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: {
        exclude: [
          "password",
          "reset_otp",
          "reset_otp_expires",
          "login_failed_attempts",
        ],
      },
      include: [
        {
          model: TradesmanProfile,
          as: "tradesmanProfile",
          required: false, // 🔑 tradesman illatti yum user varanum
        },
      ],
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      loggedIn: true,
      user,
      isTradesman: !!user.tradesmanProfile, // frontend helper
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      first_name,
      last_name,
      name,
      phone_number,
      password
    } = req.body;

    const updateData = {
      first_name,
      last_name,
      name,
      phone_number
    };

    // Password update (optional)
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }

    // Profile image update (optional)
    if (req.file) {
      updateData.profile_image = `/uploads/profile/${req.file.filename}`;
    }

    await User.update(updateData, {
      where: { id: userId }
    });

    return res.json({
      success: true,
      message: "Profile updated successfully"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Profile update failed"
    });
  }
};

exports.registerTradesman = async (req, res) => {
  const t = await sequelize.transaction(); // ✅ start transaction
  try {
    const {
      first_name, 
      last_name,
      email,
      password,
      phone_number,
      trade_type,
      experience_years,
      location,
      daily_rate,
    } = req.body;

    if (!email || !password || !phone_number || !trade_type) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existingUser = await User.findOne({ where: { email }, transaction: t });
    if (existingUser) {
      await t.rollback();
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
 
    let profileImage = null;
    if (req.file) {
      profileImage = `/uploads/profile/${req.file.filename}`;
    }

    // 1️⃣ Create User inside transaction
    const user = await User.create({
      first_name,
      last_name,
      name: `${first_name} ${last_name}`,
      email,
      password: hashedPassword,
      phone_number,
      role: 'tradesman',
      profile_image: profileImage,
      status: "active",
      login_failed_attempts: 0
    }, { transaction: t });

    // 2️⃣ Create Tradesman Profile inside transaction
    const profile = await TradesmanProfile.create({
      user_id: user.id,
      trade_type,
      experience_years: experience_years || 0,
      location: location || null,
      base_rate: daily_rate || 0,
      verified: false
    }, { transaction: t });

    // 3️⃣ Commit transaction if all succeeded
    await t.commit();

    return res.status(201).json({
      message: 'Tradesman registered successfully',
      user,
      profile,
    });

  } catch (error) {
    console.error(error);
    await t.rollback(); // ❌ Rollback if anything failed
    return res.status(500).json({ message: 'Server error' });
  }
};