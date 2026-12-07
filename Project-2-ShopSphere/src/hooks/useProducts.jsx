
import { useState, useEffect } from "react";

const API_URL = "https://fakestoreapi.com";

const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch products and categories together
        const [productsResponse, categoriesResponse] =
          await Promise.all([
            fetch(`${API_URL}/products`),
            fetch(`${API_URL}/products/categories`)
          ]);

        // Check API responses
        if (!productsResponse.ok || !categoriesResponse.ok) {
          throw new Error("Failed to fetch store data.");
        }

        // Convert responses into JSON
        const productsData = await productsResponse.json();
        const categoriesData = await categoriesResponse.json();

        // Update React states
        setProducts(productsData);
        setCategories(categoriesData);

      } catch (err) {
        console.error("API Error:", err);
        setError("Unable to load products. Please try again.");

      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return {
    products,
    categories,
    loading,
    error
  };
};

export default useProducts;
