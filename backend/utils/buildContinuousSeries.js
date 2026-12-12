module.exports.buildContinuousSeries = (rawSeries, startDate, endDate) => {
  const revenueByDate = new Map(
    rawSeries.map((item) => [item.date, item.revenue]),
  );

  // For "All Time" (no bounds), just format existing days
  if (!startDate || !endDate) {
    return rawSeries.map((item) => ({
      date: item.date,
      label: new Date(`${item.date}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      revenue: item.revenue,
    }));
  }

  const series = [];
  const cursor = new Date(startDate);
  cursor.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);

  while (cursor <= end) {
    const year = cursor.getFullYear();
    const month = String(cursor.getMonth() + 1).padStart(2, "0");
    const day = String(cursor.getDate()).padStart(2, "0");
    const dateKey = `${year}-${month}-${day}`;

    series.push({
      date: dateKey,
      label: cursor.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      revenue: revenueByDate.get(dateKey) || 0,
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  return series;
};
