module.exports.safeUser = (user) => {
  const { password, ...rest } = user.toObject();
  return rest;
};
