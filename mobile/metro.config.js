const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
const features = path.resolve(__dirname, '../src/features')

config.watchFolders = [
    ...config.watchFolders,
    path.join(features, 'boosters/assets'),
    path.join(features, 'creation-card/assets'),
]

config.resolver.nodeModulesPaths = [path.join(__dirname, 'node_modules')]

module.exports = config
