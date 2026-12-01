const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const path = require('path');
const TestDataLoader = require('../../utils/TestDataLoader');
const ScenarioContext = require('../../utils/api/ScenarioContext');
const ApiClient = require('../../utils/api/ApiClient');
const config = require('../../utils/ConfigManager');

setDefaultTimeout(config.getStepTimeout());
console.log(`[Config] API run | Environment: ${config.getEnv()}`);

Before(async function (scenario) {
  this.scenarioContext = new ScenarioContext();
  this.scenarioContext.setScenario(scenario);
  this.api = new ApiClient();

  // src/testdata/api/<FeatureFileName>.json
  const featureName = path.basename(scenario.gherkinDocument.uri, '.feature');
  const testData = TestDataLoader.getTestData(`api/${featureName}`, scenario.pickle.name);
  this.scenarioContext.setTestData(testData);

  console.log(`\n🚀 Starting scenario: ${scenario.pickle.name}`);
});

After(async function (scenario) {
  // Cleanups need a live client, so run them before dispose().
  await this.scenarioContext.runCleanups();
  await this.scenarioContext.cleanup();
  await this.api.dispose();
  console.log(`✨ Scenario completed: ${scenario.pickle.name} - ${scenario.result.status}\n`);
});
