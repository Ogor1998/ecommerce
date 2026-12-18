import api from "./axios";

export const fetchProducts = (specs = {}) => {
  // accept both fetchProducts({ q }) and fetchProducts({ params: { q } })
  const params = specs.params ?? specs;
  return api.get("/products", { params });
};
export const filterProducts = (specs = {}) => {
  const params = specs.params ?? specs;
  return api.get("/products/filter", { params });
};
export const fetchProduct = (slug) => {
  return api.get(`/products/${slug}`);
};
export const fetchCategories = () => api.get("/products/categories");
export const newProduct = (specs) => {
  return api.post("/products/new", specs);
};
export const updateProduct = (slug, specs) => {
  return api.patch(`/products/update/${slug}`, specs);
};

export const deleteProduct = (productId) => {
  return api.patch(`/products/delete/${productId}`);
};
export const saveProduct = (productId) => {
  return api.post(`/products/${productId}/save`);
};
export const getSavedProduct = () => {
  return api.get(`/products/saved-products`);
};
export const deleteSavedProduct = (productId) => {
  console.log("this is product id", productId);
  return api.delete(`/products/${productId}/delete`);
};
