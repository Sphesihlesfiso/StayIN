export const VERIFICATION_EMAIL_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your StayIn Account</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f4; font-family:Arial,sans-serif; color:#252b26;">
  <div style="max-width:600px; margin:30px auto; padding:0 15px;">
    <div style="background:linear-gradient(135deg,#526b55,#a9bba8); padding:35px 25px; text-align:center; border-radius:10px 10px 0 0;">
      <h1 style="color:#ffffff; margin:0; font-size:30px; font-weight:700; letter-spacing:1px;">StayIn</h1>
      <p style="color:#f4f6f4; margin:10px 0 0; font-size:14px;">Find a place that feels like home.</p>
    </div>

    <div style="background-color:#ffffff; padding:35px 30px; border-radius:0 0 10px 10px;">
      <h2 style="color:#252b26; margin-top:0; font-size:22px;">Verify your email address</h2>

      <p>Hello,</p>
      <p>Thank you for joining StayIn! We're glad to have you here.</p>
      <p>To complete your registration, enter the verification code below:</p>

      <div style="background-color:#f4f6f4; border:1px solid #dce5da; border-radius:8px; text-align:center; padding:22px; margin:28px 0;">
        <span style="font-size:34px; font-weight:bold; letter-spacing:9px; color:#526b55;">{verificationCode}</span>
      </div>

      <p style="font-size:14px; color:#737b74;">This code expires in <strong style="color:#252b26;">10 minutes</strong>. Please do not share it with anyone.</p>

      <p>If you didn't create a StayIn account, you can safely ignore this email.</p>

      <p style="margin-top:30px;">Best regards,<br><strong style="color:#526b55;">The StayIn Team</strong></p>
    </div>

    <div style="text-align:center; padding:20px; color:#737b74; font-size:12px;">
      <p>This is an automated message. Please do not reply to this email.</p>
      <p>&copy; 2026 StayIn. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

export const PASSWORD_RESET_REQUEST_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your StayIn Password</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f4; font-family:Arial,sans-serif; color:#252b26;">
  <div style="max-width:600px; margin:30px auto; padding:0 15px;">
    <div style="background:linear-gradient(135deg,#526b55,#a9bba8); padding:35px 25px; text-align:center; border-radius:10px 10px 0 0;">
      <h1 style="color:#ffffff; margin:0; font-size:30px; font-weight:700; letter-spacing:1px;">StayIn</h1>
      <p style="color:#f4f6f4; margin:10px 0 0; font-size:14px;">Account security</p>
    </div>

    <div style="background-color:#ffffff; padding:35px 30px; border-radius:0 0 10px 10px;">
      <h2 style="color:#252b26; margin-top:0; font-size:22px;">Password reset request</h2>

      <p>Hello,</p>
      <p>We received a request to reset the password associated with your StayIn account.</p>
      <p>Enter the following code to continue:</p>

      <div style="background-color:#f4f6f4; border:1px solid #dce5da; border-radius:8px; text-align:center; padding:22px; margin:28px 0;">
        <span style="font-size:34px; font-weight:bold; letter-spacing:9px; color:#526b55;">{resetCode}</span>
      </div>

      <p style="font-size:14px; color:#737b74;">This code expires in <strong style="color:#252b26;">10 minutes</strong>.</p>

      <p>If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>

      <p style="margin-top:30px;">Best regards,<br><strong style="color:#526b55;">The StayIn Team</strong></p>
    </div>

    <div style="text-align:center; padding:20px; color:#737b74; font-size:12px;">
      <p>This is an automated message. Please do not reply to this email.</p>
      <p>&copy; 2026 StayIn. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

export const PASSWORD_RESET_SUCCESS_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your StayIn Password Has Been Changed</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f4; font-family:Arial,sans-serif; color:#252b26;">
  <div style="max-width:600px; margin:30px auto; padding:0 15px;">
    <div style="background:linear-gradient(135deg,#526b55,#a9bba8); padding:35px 25px; text-align:center; border-radius:10px 10px 0 0;">
      <h1 style="color:#ffffff; margin:0; font-size:30px; font-weight:700; letter-spacing:1px;">StayIn</h1>
      <p style="color:#f4f6f4; margin:10px 0 0; font-size:14px;">Account security</p>
    </div>

    <div style="background-color:#ffffff; padding:35px 30px; border-radius:0 0 10px 10px;">
      <h2 style="color:#252b26; margin-top:0; font-size:22px;">Password changed successfully</h2>

      <p>Hello,</p>
      <p>Your StayIn account password has been successfully changed.</p>

      <div style="text-align:center; margin:28px 0;">
        <div style="background-color:#e8f0e7; color:#526b55; width:58px; height:58px; line-height:58px; border-radius:50%; display:inline-block; font-size:32px; font-weight:bold;">
          &#10003;
        </div>
      </div>

      <p>If you made this change, no further action is required.</p>

      <p><strong>If you did not change your password:</strong> Please contact StayIn support as soon as possible to secure your account.</p>

      <p style="margin-top:30px;">Best regards,<br><strong style="color:#526b55;">The StayIn Team</strong></p>
    </div>

    <div style="text-align:center; padding:20px; color:#737b74; font-size:12px;">
      <p>This is an automated message. Please do not reply to this email.</p>
      <p>&copy; 2026 StayIn. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;