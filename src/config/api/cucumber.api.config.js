// API-only run: no browser hooks, no UI step definitions.
module.exports = {
  default: {
    paths: ['src/features/api/**/*.feature'],
    require: ['src/core/api/**/*.js', 'src/step_definitions/api/**/*.js'],
    ...(process.env.TAGS && { tags: process.env.TAGS }),
    format: [
      'progress-bar',
      'html:reports/api/cucumber-report.html',
      'json:reports/api/cucumber-report.json',
      'junit:reports/api/cucumber-report.xml'
    ],
    formatOptions: {
      snippetInterface: 'async-await'
    },
    dryRun: false,
    parallel: 1
  }
};
