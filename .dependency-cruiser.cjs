/**
 * The dependency rule: dependencies point inward only.
 *   packages/core  <-  adapters (server/src/adapters, client/src/adapters)  <-  composition roots (server/src/config, client/src/main.jsx)
 */
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'core-is-pure',
      comment: 'packages/core imports only itself: no Node built-ins, no npm packages (Express, pg, React...), no server or client code.',
      severity: 'error',
      from: { path: '^packages/core/' },
      to: { pathNot: '^packages/core/' },
    },
    {
      name: 'core-no-node-builtins',
      severity: 'error',
      from: { path: '^packages/core/' },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'domain-does-not-know-application',
      comment: 'The domain is the innermost ring.',
      severity: 'error',
      from: { path: '^packages/core/domain/' },
      to: { path: '^packages/core/(application|testing)/' },
    },
    {
      name: 'production-core-does-not-use-test-doubles',
      severity: 'error',
      from: { path: '^packages/core/(domain|application)/' },
      to: { path: '^packages/core/testing/' },
    },
    {
      name: 'server-adapters-do-not-know-the-composition-root',
      severity: 'error',
      from: { path: '^server/src/adapters/' },
      to: { path: '^server/src/(config|main\.js)' },
    },
    {
      name: 'inbound-and-outbound-adapters-are-independent',
      severity: 'error',
      from: { path: '^server/src/adapters/inbound/' },
      to: { path: '^server/src/adapters/outbound/' },
    },
    {
      name: 'outbound-adapters-do-not-know-inbound',
      severity: 'error',
      from: { path: '^server/src/adapters/outbound/' },
      to: { path: '^server/src/adapters/inbound/' },
    },
    {
      name: 'client-ui-does-not-know-adapters',
      comment: 'Screens and components stay presentational; only client/src/main.jsx picks and wires a gateway adapter.',
      severity: 'error',
      from: { path: '^client/src/(screens|components|store|App\.jsx)' },
      to: { path: '^client/src/adapters/' },
    },
    {
      name: 'client-adapters-do-not-know-ui',
      severity: 'error',
      from: { path: '^client/src/adapters/' },
      to: { path: '^client/src/(screens|components|store|App\.jsx)' },
    },
    {
      name: 'no-unresolvable',
      comment: 'Every import must resolve, so the rules above see where it really points.',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    // node_modules must stay IN the graph (only not followed), or imports of npm packages are invisible to the rules
    exclude: { path: '(^|/)dist/|[.]test[.]js$' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'default'], extensions: ['.js', '.jsx'] },
    combinedDependencies: true,
  },
};
