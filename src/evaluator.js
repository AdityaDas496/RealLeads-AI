import {
    extractInformation
  }
  from "./extractor.js";
  
  import {
    normalizeExtraction
  }
  from "./normalizer.js";
  
  import {
    testCases
  }
  from "./testCases.js";
  
  function compareFields(
    extracted,
    expected
  ) {
  
    let passed = true;
  
    for (const key in expected) {
  
      const expectedValue =
        expected[key];
  
      const actualValue =
        extracted[key];
  
      if (
        JSON.stringify(expectedValue)
        !==
        JSON.stringify(actualValue)
      ) {
  
        passed = false;
  
        console.log(
          `❌ ${key}`
        );
  
        console.log(
          `Expected:`,
          expectedValue
        );
  
        console.log(
          `Actual:`,
          actualValue
        );
      }
    }
  
    return passed;
  }
  
  async function runTests() {
  
    let passedCount = 0;
  
    for (const test of testCases) {
  
      console.log("\n================");
  
      console.log(
        "INPUT:"
      );
  
      console.log(test.input);
  
      let extracted =
        await extractInformation(
          test.input,
          test.action || null
        );
  
      extracted =
        normalizeExtraction(
          extracted,
          test.input
        );
  
      console.log(
        "\nEXTRACTED:"
      );
  
      console.log(extracted);
  
      const passed =
        compareFields(
          extracted,
          test.expected
        );
  
      if (passed) {
  
        console.log(
          "\n✅ PASSED"
        );
  
        passedCount++;
      }
  
      else {
  
        console.log(
          "\n❌ FAILED"
        );
      }
    }
  
    console.log("\n================");
  
    console.log(
      `FINAL SCORE: ${passedCount}/${testCases.length}`
    );
  }
  
  runTests();