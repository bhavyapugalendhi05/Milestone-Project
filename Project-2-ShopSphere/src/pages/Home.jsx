
import { useState, useMemo } from "react";
import useProducts from "../hooks/useProducts";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

function Home() {
  const { products, categories, loading, error } = useProducts();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortOrder, setSortOrder] = useState("default");

  // Search, filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search by product title
    if (search.trim()) {
      result = result.filter((product) =>
        product.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== "all") {
      result = result.filter(
        (product) => product.category === selectedCategory
      );
    }

    // Sort by price
    if (sortOrder === "low-high") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "high-low") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, search, selectedCategory, sortOrder]);

  return (
    <main className="home-page">

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">WELCOME TO SHOPSPHERE</span>

          <h1>
            Discover Products.
            <br />
            Shop Smarter.
          </h1>

          <p>
            Explore our collection of quality products
            and find something you love.
          </p>

          <a href="#products" className="hero-btn">
            Explore Products →
          </a>
        </div>
      </section>

      {/* Products Section */}
      <section className="products-section" id="products">

        <div className="section-heading">
          <div>
            <span className="section-tag">OUR COLLECTION</span>
            <h2>Explore Products</h2>
            <p>Find the perfect products for your needs.</p>
          </div>

          <span className="product-count">
            {filteredProducts.length} Products
          </span>
        </div>

        {/* Search and Filters */}
        <div className="filter-container">

          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="filter-select"
          >
            <option value="default">Default Sorting</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
          </select>

        </div>

        {/* Loading */}
        {loading && <Loader />}

        {/* Error */}
        {!loading && error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && (
          <>
            {filteredProducts.length > 0 ? (
              <div className="products-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-results">
                <h3>No products found</h3>
                <p>Try another search or category.</p>
              </div>
            )}
          </>
        )}

      </section>

    </main>
  );
}

export default Home;
