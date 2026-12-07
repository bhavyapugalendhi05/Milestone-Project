
import { useEffect, useState, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import Loader from "../components/Loader";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `https://fakestoreapi.com/products/${id}`
        );

        if (!response.ok) {
          throw new Error("Product not found");
        }

        const data = await response.json();
        setProduct(data);
      } catch (err) {
        setError("Unable to load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) return <Loader />;

  if (error || !product) {
    return (
      <main className="product-details-page">
        <h2>{error || "Product not found"}</h2>
        <Link to="/">Back to Home</Link>
      </main>
    );
  }

  return (
    <main className="product-details-page">
      <Link to="/" className="back-link">
        ← Back to Products
      </Link>

      <div className="product-details-container">
        <div className="details-image-box">
          <img src={product.image} alt={product.title} />
        </div>

        <div className="details-content">
          <p className="product-category">{product.category}</p>

          <h1>{product.title}</h1>

          <p className="details-rating">
            ⭐ {product.rating.rate} ({product.rating.count} reviews)
          </p>

          <h2 className="details-price">
            ${product.price.toFixed(2)}
          </h2>

          <h3>Description</h3>
          <p className="details-description">
            {product.description}
          </p>

          <button
            className="add-cart-btn details-cart-btn"
            onClick={() => addToCart(product)}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
