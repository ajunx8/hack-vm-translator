const { fs: fsPromisesInstance } = require('memfs');
module.exports = fsPromisesInstance.promises;
