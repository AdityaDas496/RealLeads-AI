import {
    handleMessage
  }
  from "./app.js";
  
  const phone =
    "9999999999";
  
  async function test() {
  
    const messages = [
  
      "Hi",
  
      "I want to buy property",
  
      "Mumbai",
  
      "Need 3 bhk apartment",
  
      "Budget is 1 crore",
  
      "Near metro"
    ];
  
    for (
      const message of messages
    ) {
  
      console.log(
        "\nUSER:",
        message
      );
  
      const reply =
        await handleMessage(
          message,
          phone
        );
  
      console.log(
        "\nAI:",
        reply
      );
    }
  }
  
  test();