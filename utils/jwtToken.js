export const sendToken = (user, statusCode, message, res) => {
  const token = user.getJWTToken();
  const cookieDays = Number(process.env.COOKIE_EXPIRE) || 7;
  const options = {
    expires: new Date(Date.now() + cookieDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: true,
    sameSite: "None",
  };
  // Never send the password hash back to the client (it is present on the
  // document after create() and after login's select("+password")).
  const safeUser = user.toObject();
  delete safeUser.password;
  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    user: safeUser,
    message,
    token,
  });
};
