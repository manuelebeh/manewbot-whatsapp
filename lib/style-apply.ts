
type CharMap = Record<string, string>;

function apply(charMap: CharMap, text: string) {
  let result = "";
  for (let char of text.split("")) {
    if (charMap[char] !== undefined) {
      result += charMap[char];
    } else if (charMap[char.toLowerCase()] !== undefined) {
      result += charMap[char.toLowerCase()];
    } else {
      result += char;
    }
  }
  return result;
}
function list(sampleText: string, styles: Record<string, any>) {
  let styleKeys = Object.keys(styles).filter(key => key.length < 3);
  let output = "\n*Style disponible:*\n\n";
  styleKeys.forEach((styleKey, index) => {
    output += index + 1 + ". " + apply(styles[styleKey], sampleText) + "\n";
  });
  return output;
}

export { apply, list };
