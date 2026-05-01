export function analyzeText(text: string) {
  const styles = ["奶油风", "中古风", "原木风", "全屋定制", "极简", "法式"];
  const tags: string[] = [];
  
  styles.forEach(style => {
    if (text.includes(style)) {
      tags.push(style);
    }
  });

  let intentScore = 30;
  if (text.includes("多少钱") || text.includes("价格")) intentScore += 15;
  if (text.includes("地址") || text.includes("在哪") || text.includes("门店")) intentScore += 30;
  if (text.includes("现货")) intentScore += 10;
  if (text.includes("预约") || text.includes("参观")) intentScore += 20;

  const randomSuffix = Math.floor(Math.random() * 9000) + 1000;
  const nickname = `User_${randomSuffix}`;

  return { intentScore, tags, nickname };
}

export function batchParse(text: string) {
  const pattern = /^(.+?)[:：]\s*(.+)$/gm;
  const matches = Array.from(text.matchAll(pattern));

  if (matches.length > 0) {
    return matches.map(match => {
      const nickname = match[1].trim();
      const content = match[2].trim();
      const analysis = analyzeText(content);
      return {
        ...analysis,
        nickname,
        rawContent: content
      };
    });
  } else {
    return text.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => {
        const analysis = analyzeText(line);
        return {
          ...analysis,
          rawContent: line
        };
      });
  }
}
