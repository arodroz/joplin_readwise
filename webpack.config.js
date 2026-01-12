const path = require('path');
const fs = require('fs-extra');
const CopyPlugin = require('copy-webpack-plugin');
const tar = require('tar');
const glob = require('glob');

const rootDir = path.resolve(__dirname);
const distDir = path.resolve(rootDir, 'dist');
const srcDir = path.resolve(rootDir, 'src');
const publishDir = path.resolve(rootDir, 'publish');

const manifestPath = path.resolve(srcDir, 'manifest.json');
const manifest = fs.readJsonSync(manifestPath);
const pluginArchiveFilePath = path.resolve(publishDir, `${manifest.id}.jpl`);
const pluginInfoFilePath = path.resolve(publishDir, `${manifest.id}.json`);

function readManifest(manifestPath) {
  const content = fs.readFileSync(manifestPath, 'utf8');
  return JSON.parse(content);
}

function createPluginArchive(sourceDir, destPath) {
  const distFiles = glob.sync('**/*', { cwd: sourceDir, nodir: true });

  fs.ensureDirSync(path.dirname(destPath));

  return tar.create(
    {
      strict: true,
      portable: true,
      file: destPath,
      cwd: sourceDir,
      sync: true,
    },
    distFiles
  );
}

function createPluginInfo(manifestPath, destPath) {
  const manifest = readManifest(manifestPath);
  const pluginInfo = {
    ...manifest,
    _publish_hash: `sha256:${Date.now()}`,
    _publish_commit: 'main',
  };
  fs.writeFileSync(destPath, JSON.stringify(pluginInfo, null, '\t'));
}

const baseConfig = {
  mode: 'production',
  target: 'node',
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
    ],
  },
  resolve: {
    alias: {
      api: path.resolve(__dirname, 'api'),
    },
    extensions: ['.tsx', '.ts', '.js'],
  },
  optimization: {
    minimize: false,
  },
};

const pluginConfig = {
  ...baseConfig,
  entry: './src/index.ts',
  output: {
    filename: 'index.js',
    path: distDir,
  },
  plugins: [
    new CopyPlugin({
      patterns: [
        {
          from: '**/*',
          context: srcDir,
          to: distDir,
          globOptions: {
            ignore: ['**/*.ts', '**/*.tsx'],
          },
        },
      ],
    }),
  ],
};

const createArchiveConfig = {
  ...baseConfig,
  entry: './dist/index.js',
  output: {
    filename: 'index.js',
    path: publishDir,
  },
  plugins: [
    {
      apply: (compiler) => {
        compiler.hooks.done.tap('CreateArchivePlugin', () => {
          createPluginArchive(distDir, pluginArchiveFilePath);
          createPluginInfo(manifestPath, pluginInfoFilePath);
          console.log(`Plugin archive created at: ${pluginArchiveFilePath}`);
        });
      },
    },
  ],
};

module.exports = (env) => {
  const configType = env && env.joplinConfig;

  if (configType === 'buildMain') return pluginConfig;
  if (configType === 'createArchive') return createArchiveConfig;

  return pluginConfig;
};
