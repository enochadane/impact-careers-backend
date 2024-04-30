export const signInUpEmailTemplate = (otpCode: string, to: string) => `
      <div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
          <div style="margin:50px auto;width:70%;padding:20px 0">
              <div style="border-bottom:1px solid #eee">
              <a href="" style="font-size:1.4em;color: #16A34A;text-decoration:none;font-weight:600">Impact Careers</a>
              </div>
              <p style="font-size:1.1em">Hi, ${to}</p>
              <h4></h4>
              <p>Thank you for choosing Impact Careers. Here's your OTP. It will expire after 10 mins.</p>
              <h4 style="background: #16A34A;margin: 0 auto;width: max-content;padding: 10px 30px;color: #fff;border-radius: 4px;">
                ${otpCode}
              </h4>
              <p style="font-size:0.9em;">Regards,<br />Impact Careers</p>
              <hr style="border:none;border-top:1px solid #eee" />
              <div style="float:right;padding:8px 0;color:##16A34A;font-size:0.8em;line-height:1;font-weight:300">
              <p>Impact Careers</p>
              </div>
          </div>
      </div>
      `;

export const jobMatchEmailTemplate = (
  firstName: string,
  jobTitle: string,
  jobDescription: string,
  jobUrl: string,
) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Recommended Job</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 20px auto;
          padding: 20px;
          max-width: 800px;
        }
        .container {
          max-width: 800px;
          margin: 0;
          padding: 20px;
          border: 1px solid #ccc;
          border-radius: 10px;
        }
        p {
          color: #666;
        }
        .job-description {
          color: #666;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 3; /* Number of lines to show */
          -webkit-box-orient: vertical;
        }
        .button {
          display: inline-block;
          padding: 10px 20px;
          background-color: #16A34A;
          color: #ffffff;
          text-decoration: none;
          border-radius: 5px;
        }
        .name {
          color: #333;
        }
      </style>
    </head>
    <body>
      <h2 class="name">Hey ${firstName},</h2>
      <p>We've found a new job opening that might be a great fit for your skills and interests:</p>
      <div class="container">
        <h2>${jobTitle}</h2>
        <div class="job-description">
          <p>${jobDescription}</p>
        </div>
      </div>
      <p>Click the button below to view more details and apply for the position:</p>
      <a class="button" href="${jobUrl}" target="_blank" style="color: #fff;">View Job</a>
      <p>We hope this recommendation is helpful!</p>
      <p>Best regards,<br>The Impact Careers Team</p>
    </body>
    </html>
    `;
