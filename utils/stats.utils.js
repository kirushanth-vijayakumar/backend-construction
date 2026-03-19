exports.calcPercentage = (current, previous) => {
  if (!previous || previous === 0) return 100;
  return Math.round(((current - previous) / previous) * 100);
};

exports.formatChange = (value) => {
  return value >= 0 ? `+${value}%` : `${value}%`;
};

exports.timeAgo = (date) => {
  const seconds = Math.floor((new Date() - date) / 1000);

  const intervals = {
    year: 31536000,
    month: 2592000,
    day: 86400,
    hour: 3600,
    minute: 60,
  };

  for (let key in intervals) {
    const value = Math.floor(seconds / intervals[key]);
    if (value >= 1) {
      return `${value} ${key}${value > 1 ? "s" : ""} ago`;
    }
  }
  return "Just now";
};