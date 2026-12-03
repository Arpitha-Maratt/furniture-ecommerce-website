
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    X,
    Scale,
    ShoppingBag,
    Trash2
} from "lucide-react";
import "./Compare.css";

function Compare() {
    const [products, setProducts] = useState(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem("compareProducts") || "[]"
            );

            return Array.isArray(saved) ? saved.slice(0, 3) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem("compareProducts", JSON.stringify(products));
    }, [products]);

    const removeProduct = (productId) => {
        setProducts((previous) =>
            previous.filter(
                (product) => Number(product.id) !== Number(productId)
            )
        );
    };

    const clearComparison = () => {
        setProducts([]);
    };

    const getImage = (product) => {
        if (Array.isArray(product.images) && product.images.length > 0) {
            const primaryImage = product.images.find(
                (image) => image.primaryImage
            );

            return primaryImage?.imageUrl || product.images[0].imageUrl;
        }

        if (typeof product.images === "string" && product.images) {
            return product.images;
        }

        return product.imageUrl || product.image || "";
    };

    const getValue = (product, fields) => {
        for (const field of fields) {
            const value = product[field];

            if (value !== undefined && value !== null && value !== "") {
                return value;
            }
        }

        return "Not specified";
    };

    if (products.length === 0) {
        return (
            <div className="compare-page">
                <div className="compare-empty">
                    <Scale size={55} strokeWidth={1.2} />

                    <span>PRODUCT COMPARISON</span>

                    <h1>No Products to Compare</h1>

                    <p>
                        Add your favourite furniture pieces to compare
                        their features, prices and specifications.
                    </p>

                    <Link to="/" className="compare-shop-button">
                        <ShoppingBag size={17} />
                        Explore Collection
                    </Link>
                </div>
            </div>
        );
    }

    const comparisonRows = [
        {
            label: "Brand",
            getValue: (product) =>
                getValue(product, ["brand", "brandName"])
        },
        {
            label: "Category",
            getValue: (product) =>
                getValue(product, ["category", "categoryName"])
        },
        {
            label: "Price",
            getValue: (product) =>
                product.price != null
                    ? `₹${Number(product.price).toLocaleString("en-IN")}`
                    : "Not specified"
        },
        {
            label: "Original Price",
            getValue: (product) =>
                getValue(product, ["originalPrice", "original_price"]) !== "Not specified"
                    ? `₹${Number(
                        getValue(product, ["originalPrice", "original_price"])
                    ).toLocaleString("en-IN")}`
                    : "Not specified"
        },
        {
            label: "Material",
            getValue: (product) =>
                getValue(product, ["material"])
        },
        {
            label: "Color",
            getValue: (product) =>
                getValue(product, ["color"])
        },
        {
            label: "Dimensions",
            getValue: (product) => {
                const dimensions = [
                    product.width && `W: ${product.width}`,
                    product.height && `H: ${product.height}`,
                    product.depth && `D: ${product.depth}`
                ].filter(Boolean);

                return dimensions.length > 0
                    ? dimensions.join(" × ")
                    : getValue(product, ["dimensions"]);
            }
        },
        {
            label: "Warranty",
            getValue: (product) =>
                product.warrantyMonths != null
                    ? `${product.warrantyMonths} Months`
                    : getValue(product, ["warranty"])
        },
        {
            label: "Availability",
            getValue: (product) =>
                product.stock != null
                    ? Number(product.stock) > 0
                        ? "In Stock"
                        : "Out of Stock"
                    : "Not specified"
        }
    ];

    return (
        <div className="compare-page">
            <div className="compare-header">
                <Link to="/" className="compare-back-link">
                    <ArrowLeft size={17} />
                    Continue Shopping
                </Link>

                <div className="compare-heading">
                    <span>MAKE THE RIGHT CHOICE</span>
                    <h1>Compare Products</h1>
                    <p>
                        Explore the details and find the perfect furniture
                        for your space.
                    </p>
                </div>

                <button
                    className="compare-clear-button"
                    onClick={clearComparison}
                >
                    <Trash2 size={15} />
                    Clear All
                </button>
            </div>

            <div className="compare-table-wrapper">
                <table className="compare-table">
                    <thead>
                    <tr>
                        <th className="compare-feature-heading">
                            Product Details
                        </th>

                        {products.map((product) => (
                            <th key={product.id}>
                                <div className="compare-product-card">
                                    <button
                                        className="compare-remove-button"
                                        onClick={() =>
                                            removeProduct(product.id)
                                        }
                                        aria-label={`Remove ${product.name}`}
                                    >
                                        <X size={17} />
                                    </button>

                                    <Link
                                        to={`/products/${product.id}`}
                                        className="compare-product-image"
                                    >
                                        {getImage(product) ? (
                                            <img
                                                src={getImage(product)}
                                                alt={product.name}
                                            />
                                        ) : (
                                            <ShoppingBag size={35} />
                                        )}
                                    </Link>

                                    <h3>{product.name}</h3>

                                    <p className="compare-product-price">
                                        {product.price != null
                                            ? `₹${Number(
                                                product.price
                                            ).toLocaleString("en-IN")}`
                                            : "Price unavailable"}
                                    </p>

                                    <Link
                                        to={`/products/${product.id}`}
                                        className="compare-view-button"
                                    >
                                        View Product
                                    </Link>
                                </div>
                            </th>
                        ))}
                    </tr>
                    </thead>

                    <tbody>
                    {comparisonRows.map((row) => (
                        <tr key={row.label}>
                            <td className="compare-feature-name">
                                {row.label}
                            </td>

                            {products.map((product) => (
                                <td key={product.id}>
                                    {row.getValue(product)}
                                </td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            <div className="compare-footer">
                <p>
                    Comparing {products.length} of 3 products
                </p>

                <Link to="/" className="compare-add-more">
                    Add More Products
                </Link>
            </div>
        </div>
    );
}

export default Compare;
