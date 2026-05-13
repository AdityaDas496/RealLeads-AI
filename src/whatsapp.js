import express from "express";
import twilio from "twilio";

import {
  handleMessage
}
from "./app.js";

const router =
  express.Router();

const client =
  twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

router.post(

  "/whatsapp",

  async (req, res) => {

    const message =
      req.body.Body;

    const phone =
      req.body.From;

    const latitude =
      req.body.Latitude;
    
    const longitude =
      req.body.Longitude;

    console.log(
      "WhatsApp message:",
      message
    );

    // immediately respond to Twilio
    res.sendStatus(200);

    // process AI after response
    const reply =
    await handleMessage(
      message,
      phone,
      latitude,
      longitude
    );

    // send WhatsApp message manually
    await client.messages.create({

      from:
        "whatsapp:+14155238886",

      to: phone,

      body: reply

    });

    console.log(
      "WhatsApp reply sent"
    );
  }
);

export default router;