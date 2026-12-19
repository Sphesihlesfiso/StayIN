
import { PASSWORD_RESET_REQUEST_TEMPLATE, VERIFICATION_EMAIL_TEMPLATE,PASSWORD_RESET_SUCCESS_TEMPLATE } from "./emailTemplates"
import { mailTrapClient,sender } from "../config/mailtrap"


export const sendVerificationEmail =async(email:string,verificationToken:string)=>{
    const recipient=[{email}]
    try {
        const response = await mailTrapClient.send({
          from: sender,
          to: recipient,
          subject: "Verify your email",
          html: VERIFICATION_EMAIL_TEMPLATE.replace(
            "{verificationCode}",
            verificationToken,
          ),
          category: "Email verification",
        });
        
    } catch (error:any) {
        throw new Error(`Email failed: ${error.message}`);
        
    }
}
export const sendPasswordResetEmail = async (
  email: string,
  resetCode: string
) => {
  const recipient = [{ email }]

  try {
    await mailTrapClient.send({
      from: sender,
      to: recipient,
      subject: "StayIn - Password Reset Code",
      html: PASSWORD_RESET_REQUEST_TEMPLATE.replace(
        "{resetCode}",
        resetCode
      ),
      category: "Password reset",
    })
  } catch (error: any) {
    throw new Error(`Password reset email failed: ${error.message}`)
  }
}

export const sendPasswordResetSuccessEmail = async (email: string) => {
  const recipient = [{ email }]

  try {
    await mailTrapClient.send({
      from: sender,
      to: recipient,
      subject: "StayIn - Password Reset Successful",
      html: PASSWORD_RESET_SUCCESS_TEMPLATE,
      category: "Password reset confirmation",
    })
  } catch (error: any) {
    throw new Error(`Password reset confirmation email failed: ${error.message}`)
  }
}