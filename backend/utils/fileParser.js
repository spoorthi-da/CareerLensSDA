const fs = require('fs');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');

const parsePDF = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    return data.text;
  } catch (error) {
    throw new Error('Failed to parse PDF: ' + error.message);
  }
};

const parseDocx = async (filePath) => {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (error) {
    throw new Error('Failed to parse Word document: ' + error.message);
  }
};

const extractText = async (filePath, fileType) => {
  try {
    if (fileType === 'pdf') {
      return await parsePDF(filePath);
    } else if (fileType === 'docx' || fileType === 'doc') {
      return await parseDocx(filePath);
    } else {
      throw new Error('Unsupported file type');
    }
  } catch (error) {
    throw error;
  }
};

module.exports = { extractText };

