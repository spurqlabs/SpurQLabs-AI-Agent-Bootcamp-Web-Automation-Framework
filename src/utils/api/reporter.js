const reporter = require('cucumber-html-reporter');
const path = require('path');

reporter.generate({
  theme: 'bootstrap',
  jsonFile: path.join(process.cwd(), 'reports', 'api', 'cucumber-report.json'),
  output: path.join(process.cwd(), 'reports', 'api', 'cucumber-report-styled.html'),
  reportSuiteAsScenarios: true,
  scenarioTimestamp: true,
  launchReport: false,
  metadata: { 'Test Environment': process.env.ENV || 'QA', Suite: 'API' }
});
