
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Plus,
    Pencil,
    Trash2,
    Package,
    ArrowLeft,
    X,
    Upload,
    Images,
    Link as LinkIcon,
    Star,
    Search
} from "lucide-react";
import api from "./api";
import "./AdminProducts.css";

const initialForm = {
    name: "",
    description: "",
    brand: "",
    category: "",
    material: "",
    color: "",
    price: "",
    originalPrice: "",
    stock: "",
    warrantyMonths: "",
    width: "",
    height: "",
    depth: "",
    imageUrls: "",
    active: true
};

function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [selectedStock, setSelectedStock] = useState("ALL");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [sortOption, setSortOption] = useState("DEFAULT");
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 6;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState(initialForm);
    const [editingProductId, setEditingProductId] = useState(null);

    const [selectedImages, setSelectedImages] = useState([]);
    const [imageLibrary, setImageLibrary] = useState([]);
    const [showImageLibrary, setShowImageLibrary] = useState(false);
    const [uploadingImages, setUploadingImages] = useState(false);

    // FETCH PRODUCTS

    const fetchProducts = async () => {
        try {
            setLoading(true);

            const response = await api.get("/products/admin/all");

            setProducts(response.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load products."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // FILTER AND SORT PRODUCTS

    const categories = [
        ...new Set(
            products
                .map((product) => product.category)
                .filter(Boolean)
        )
    ].sort();

    const filteredProducts = products
        .filter((product) => {
            const search = searchTerm.trim().toLowerCase();

            const matchesSearch =
                product.name?.toLowerCase().includes(search) ||
                product.brand?.toLowerCase().includes(search) ||
                product.category?.toLowerCase().includes(search);

            const matchesCategory =
                selectedCategory === "ALL" ||
                product.category === selectedCategory;

            const stock = Number(product.stock ?? 0);

            const matchesStock =
                selectedStock === "ALL" ||
                (selectedStock === "IN_STOCK" && stock > 5) ||
                (selectedStock === "LOW_STOCK" &&
                    stock > 0 && stock <= 5) ||
                (selectedStock === "OUT_OF_STOCK" && stock === 0);

            const matchesStatus =
                selectedStatus === "ALL" ||
                (selectedStatus === "ACTIVE" && product.active === true) ||
                (selectedStatus === "INACTIVE" && product.active === false);

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStock &&
                matchesStatus
            );
        })
        .sort((a, b) => {
            switch (sortOption) {
                case "NAME_ASC":
                    return (a.name || "").localeCompare(b.name || "");

                case "NAME_DESC":
                    return (b.name || "").localeCompare(a.name || "");

                case "PRICE_ASC":
                    return Number(a.price || 0) - Number(b.price || 0);

                case "PRICE_DESC":
                    return Number(b.price || 0) - Number(a.price || 0);

                case "STOCK_ASC":
                    return Number(a.stock || 0) - Number(b.stock || 0);

                case "STOCK_DESC":
                    return Number(b.stock || 0) - Number(a.stock || 0);

                default:
                    return 0;
            }
        });

    // PAGINATION

    const totalPages = Math.ceil(
        filteredProducts.length / productsPerPage
    );

    const startIndex = (currentPage - 1) * productsPerPage;

    const currentProducts = filteredProducts.slice(
        startIndex,
        startIndex + productsPerPage
    );

    // RESET PAGE WHEN FILTERS CHANGE

    useEffect(() => {
        setCurrentPage(1);
    }, [
        searchTerm,
        selectedCategory,
        selectedStock,
        selectedStatus,
        sortOption
    ]);

    // KEEP CURRENT PAGE VALID

    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    // HANDLE FORM CHANGES

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    // UPLOAD IMAGES FROM COMPUTER

    const handleFileUpload = async (event) => {
        const files = Array.from(event.target.files || []);

        if (files.length === 0) return;

        const validFiles = files.filter((file) =>
            file.type.startsWith("image/")
        );

        if (validFiles.length !== files.length) {
            alert("Please select image files only.");
        }

        if (validFiles.length === 0) return;

        try {
            setUploadingImages(true);

            const uploadedImages = await Promise.all(
                validFiles.map(async (file) => {
                    const uploadData = new FormData();
                    uploadData.append("file", file);

                    const response = await api.post(
                        "/images/upload",
                        uploadData,
                        {
                            headers: {
                                "Content-Type": "multipart/form-data"
                            }
                        }
                    );

                    return {
                        imageUrl: response.data.imageUrl,
                        primaryImage: false,
                        displayOrder: 0
                    };
                })
            );

            setSelectedImages((previous) => [
                ...previous,
                ...uploadedImages.filter(
                    (newImage) =>
                        !previous.some(
                            (image) =>
                                image.imageUrl === newImage.imageUrl
                        )
                )
            ]);
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to upload images."
            );
        } finally {
            setUploadingImages(false);
            event.target.value = "";
        }
    };

    // FETCH EXISTING IMAGES

    const fetchImageLibrary = async () => {
        try {
            const response = await api.get("/images/library");

            setImageLibrary(response.data);
            setShowImageLibrary(true);
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to load existing images."
            );
        }
    };

    // SELECT EXISTING IMAGE

    const addExistingImage = (image) => {
        setSelectedImages((previous) => {
            if (
                previous.some(
                    (item) => item.imageUrl === image.imageUrl
                )
            ) {
                return previous;
            }

            return [
                ...previous,
                {
                    imageUrl: image.imageUrl,
                    primaryImage: previous.length === 0,
                    displayOrder: previous.length
                }
            ];
        });
    };

    // ADD IMAGE USING URL

    const addImageUrl = () => {
        const trimmedUrl = formData.imageUrls.trim();

        if (!trimmedUrl) return;

        try {
            const parsedUrl = new URL(trimmedUrl);

            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                alert("Please enter a valid HTTP or HTTPS image URL.");
                return;
            }
        } catch {
            alert("Please enter a valid image URL.");
            return;
        }

        setSelectedImages((previous) => {
            if (
                previous.some(
                    (image) => image.imageUrl === trimmedUrl
                )
            ) {
                return previous;
            }

            return [
                ...previous,
                {
                    imageUrl: trimmedUrl,
                    primaryImage: previous.length === 0,
                    displayOrder: previous.length
                }
            ];
        });

        setFormData((previous) => ({
            ...previous,
            imageUrls: ""
        }));
    };

    // REMOVE IMAGE

    const removeSelectedImage = (imageUrl) => {
        setSelectedImages((previous) => {
            const updatedImages = previous.filter(
                (image) => image.imageUrl !== imageUrl
            );

            const hasPrimary = updatedImages.some(
                (image) => image.primaryImage
            );

            return updatedImages.map((image, index) => ({
                ...image,
                primaryImage: hasPrimary
                    ? image.primaryImage
                    : index === 0,
                displayOrder: index
            }));
        });
    };

    // SELECT PRIMARY IMAGE

    const setPrimaryImage = (imageUrl) => {
        setSelectedImages((previous) =>
            previous.map((image, index) => ({
                ...image,
                primaryImage: image.imageUrl === imageUrl,
                displayOrder: index
            }))
        );
    };

    // RESET FORM

    const resetForm = () => {
        setFormData(initialForm);
        setSelectedImages([]);
        setShowImageLibrary(false);
        setEditingProductId(null);
    };

    // EDIT PRODUCT

    const handleEditProduct = (product) => {
        setEditingProductId(product.id);

        setFormData({
            name: product.name || "",
            description: product.description || "",
            brand: product.brand || "",
            category: product.category || "",
            material: product.material || "",
            color: product.color || "",
            price: product.price ?? "",
            originalPrice: product.originalPrice ?? "",
            stock: product.stock ?? "",
            warrantyMonths: product.warrantyMonths ?? "",
            width: product.width ?? "",
            height: product.height ?? "",
            depth: product.depth ?? "",
            imageUrls: "",
            active: product.active ?? true
        });

        setSelectedImages(
            (product.images || []).map((image, index) => ({
                imageUrl: image.imageUrl,
                primaryImage: image.primaryImage,
                displayOrder: image.displayOrder ?? index
            }))
        );

        setShowImageLibrary(false);
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // SAVE PRODUCT - ADD OR UPDATE

    const handleAddProduct = async (event) => {
        event.preventDefault();

        if (uploadingImages) {
            alert("Please wait until image uploads finish.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const hasPrimaryImage = selectedImages.some(
                (image) => image.primaryImage
            );

            const productImages = selectedImages.map(
                (image, index) => ({
                    imageUrl: image.imageUrl,
                    primaryImage: hasPrimaryImage
                        ? image.primaryImage
                        : index === 0,
                    displayOrder: index
                })
            );

            const productData = {
                name: formData.name,
                description: formData.description,
                brand: formData.brand,
                category: formData.category,
                material: formData.material,
                color: formData.color,
                price: Number(formData.price),
                originalPrice: Number(formData.originalPrice || 0),
                stock: Number(formData.stock),
                warrantyMonths: Number(formData.warrantyMonths || 0),
                width: Number(formData.width || 0),
                height: Number(formData.height || 0),
                depth: Number(formData.depth || 0),
                active: formData.active,
                images: productImages
            };

            if (editingProductId !== null) {
                await api.put(
                    `/products/${editingProductId}`,
                    productData
                );
            } else {
                await api.post("/products", productData);
            }

            const wasEditing = editingProductId !== null;

            resetForm();
            setShowForm(false);

            await fetchProducts();

            alert(
                wasEditing
                    ? "Product updated successfully!"
                    : "Product added successfully!"
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Unable to ${editingProductId !== null ? "update" : "add"} product. Please check the details.`
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE PRODUCT

    const handleDelete = async (id) => {
        if (
            !window.confirm(
                "Are you sure you want to delete this product?"
            )
        ) {
            return;
        }

        try {
            await api.delete(`/products/${id}`);

            setProducts((previous) =>
                previous.filter((product) => product.id !== id)
            );
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to delete product."
            );
        }
    };

    return (
        <div className="admin-products-page">

            {/* HEADER */}

            <div className="admin-products-header">
                <div>
                    <Link
                        to="/admin/dashboard"
                        className="admin-back-link"
                    >
                        <ArrowLeft size={17} />
                        Dashboard
                    </Link>

                    <h1>Product Management</h1>
                    <p>Manage your furniture collection</p>
                </div>

                <button
                    type="button"
                    className="admin-add-product-btn"
                    onClick={() => {
                        if (showForm) {
                            resetForm();
                            setShowForm(false);
                        } else {
                            resetForm();
                            setShowForm(true);
                        }
                    }}
                >
                    {showForm ? <X size={18} /> : <Plus size={18} />}
                    {showForm ? "Close Form" : "Add New Product"}
                </button>
            </div>

            {/* PRODUCT FORM */}

            {showForm && (
                <div className="admin-product-form-wrapper">

                    <h2>
                        {editingProductId !== null
                            ? "Edit Product"
                            : "Add New Product"}
                    </h2>

                    <form onSubmit={handleAddProduct}>

                        <div className="admin-form-grid">

                            <div className="admin-form-group">
                                <label>Product Name *</label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Brand *</label>
                                <input
                                    name="brand"
                                    value={formData.brand}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Category *</label>
                                <input
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    placeholder="Sofa, Bed, Dining..."
                                    required
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Material</label>
                                <input
                                    name="material"
                                    value={formData.material}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Color</label>
                                <input
                                    name="color"
                                    value={formData.color}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Price (₹) *</label>
                                <input
                                    type="number"
                                    name="price"
                                    min="0"
                                    step="0.01"
                                    value={formData.price}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Original Price (₹)</label>
                                <input
                                    type="number"
                                    name="originalPrice"
                                    min="0"
                                    step="0.01"
                                    value={formData.originalPrice}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Stock *</label>
                                <input
                                    type="number"
                                    name="stock"
                                    min="0"
                                    value={formData.stock}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Warranty (Months)</label>
                                <input
                                    type="number"
                                    name="warrantyMonths"
                                    min="0"
                                    value={formData.warrantyMonths}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Width</label>
                                <input
                                    type="number"
                                    name="width"
                                    min="0"
                                    step="0.01"
                                    value={formData.width}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Height</label>
                                <input
                                    type="number"
                                    name="height"
                                    min="0"
                                    step="0.01"
                                    value={formData.height}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="admin-form-group">
                                <label>Depth</label>
                                <input
                                    type="number"
                                    name="depth"
                                    min="0"
                                    step="0.01"
                                    value={formData.depth}
                                    onChange={handleChange}
                                />
                            </div>

                        </div>

                        <div className="admin-form-group admin-description-group">
                            <label>Description *</label>
                            <textarea
                                name="description"
                                rows="4"
                                value={formData.description}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* IMAGE MANAGEMENT */}

                        <div className="admin-image-section">

                            <h3>Product Images</h3>

                            <p>
                                Add multiple product images using any of
                                the options below.
                            </p>

                            <div className="admin-image-options">

                                <label className="admin-image-option">
                                    <Upload size={22} />
                                    <span>Upload from Computer</span>

                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleFileUpload}
                                        disabled={uploadingImages}
                                    />
                                </label>

                                <button
                                    type="button"
                                    className="admin-image-option"
                                    onClick={fetchImageLibrary}
                                >
                                    <Images size={22} />
                                    <span>Choose Existing Images</span>
                                </button>

                            </div>

                            {uploadingImages && (
                                <p className="admin-uploading-message">
                                    Uploading images to Cloudinary...
                                </p>
                            )}

                            <div className="admin-image-url">
                                <input
                                    type="url"
                                    name="imageUrls"
                                    placeholder="Paste a direct image URL"
                                    value={formData.imageUrls}
                                    onChange={handleChange}
                                />

                                <button
                                    type="button"
                                    onClick={addImageUrl}
                                >
                                    <LinkIcon size={16} />
                                    Add URL
                                </button>
                            </div>

                            {selectedImages.length > 0 && (
                                <>
                                    <h4 className="admin-selected-heading">
                                        Selected Images ({selectedImages.length})
                                    </h4>

                                    <div className="admin-selected-images">

                                        {selectedImages.map((image, index) => (
                                            <div
                                                className="admin-selected-image"
                                                key={image.imageUrl}
                                            >
                                                <img
                                                    src={image.imageUrl}
                                                    alt={`Product ${index + 1}`}
                                                />

                                                <button
                                                    type="button"
                                                    className="admin-remove-image"
                                                    onClick={() =>
                                                        removeSelectedImage(image.imageUrl)
                                                    }
                                                    aria-label="Remove image"
                                                >
                                                    <X size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className={
                                                        image.primaryImage
                                                            ? "admin-primary-selected"
                                                            : "admin-primary-button"
                                                    }
                                                    onClick={() =>
                                                        setPrimaryImage(image.imageUrl)
                                                    }
                                                >
                                                    <Star size={13} />
                                                    {image.primaryImage
                                                        ? "Primary Image"
                                                        : "Set as Primary"}
                                                </button>
                                            </div>
                                        ))}

                                    </div>
                                </>
                            )}

                            {showImageLibrary && (
                                <div className="admin-image-library">

                                    <div className="admin-image-library-header">
                                        <h3>Existing Image Library</h3>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowImageLibrary(false)
                                            }
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>

                                    {imageLibrary.length === 0 ? (
                                        <p>No existing images found.</p>
                                    ) : (
                                        <div className="admin-image-library-grid">

                                            {imageLibrary.map((image) => {
                                                const isSelected =
                                                    selectedImages.some(
                                                        (item) =>
                                                            item.imageUrl === image.imageUrl
                                                    );

                                                return (
                                                    <button
                                                        type="button"
                                                        key={image.id}
                                                        className={
                                                            isSelected
                                                                ? "admin-library-image-selected"
                                                                : ""
                                                        }
                                                        onClick={() =>
                                                            addExistingImage(image)
                                                        }
                                                    >
                                                        <img
                                                            src={image.imageUrl}
                                                            alt="Existing furniture"
                                                        />

                                                        <span>
                                                            {isSelected
                                                                ? "Selected"
                                                                : "Add Image"}
                                                        </span>
                                                    </button>
                                                );
                                            })}

                                        </div>
                                    )}

                                </div>
                            )}

                        </div>

                        {/* ACTIVE STATUS */}

                        <label className="admin-active-checkbox">
                            <input
                                type="checkbox"
                                name="active"
                                checked={formData.active}
                                onChange={handleChange}
                            />
                            Active product
                        </label>

                        {/* FORM BUTTONS */}

                        <div className="admin-form-actions">

                            <button
                                type="button"
                                className="admin-cancel-btn"
                                onClick={() => {
                                    resetForm();
                                    setShowForm(false);
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="admin-save-product-btn"
                                disabled={saving || uploadingImages}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingProductId !== null
                                        ? "Update Product"
                                        : "Save Product"}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* PRODUCT SUMMARY */}

            <div className="admin-products-summary">
                <Package size={24} />

                <div>
                    <span>Total Products</span>
                    <strong>{products.length}</strong>
                </div>
            </div>

            {/* PRODUCT FILTERS */}

            <div className="admin-product-filters">

                <div className="admin-product-search">
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Search by product name, brand or category..."
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                    />

                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm("")}
                            aria-label="Clear search"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>

                <select
                    className="admin-category-filter"
                    value={selectedCategory}
                    onChange={(event) => setSelectedCategory(event.target.value)}
                >
                    <option value="ALL">All Categories</option>

                    {categories.map((category) => (
                        <option key={category} value={category}>
                            {category}
                        </option>
                    ))}
                </select>

                <select
                    className="admin-category-filter"
                    value={selectedStock}
                    onChange={(event) => setSelectedStock(event.target.value)}
                >
                    <option value="ALL">All Stock</option>
                    <option value="IN_STOCK">In Stock</option>
                    <option value="LOW_STOCK">Low Stock (1–5)</option>
                    <option value="OUT_OF_STOCK">Out of Stock</option>
                </select>

                <select
                    className="admin-category-filter"
                    value={selectedStatus}
                    onChange={(event) => setSelectedStatus(event.target.value)}
                >
                    <option value="ALL">All Products</option>
                    <option value="ACTIVE">Active Products</option>
                    <option value="INACTIVE">Inactive Products</option>
                </select>

                <select
                    className="admin-category-filter"
                    value={sortOption}
                    onChange={(event) => setSortOption(event.target.value)}
                >
                    <option value="DEFAULT">Sort Products</option>
                    <option value="NAME_ASC">Name: A – Z</option>
                    <option value="NAME_DESC">Name: Z – A</option>
                    <option value="PRICE_ASC">Price: Low to High</option>
                    <option value="PRICE_DESC">Price: High to Low</option>
                    <option value="STOCK_ASC">Stock: Low to High</option>
                    <option value="STOCK_DESC">Stock: High to Low</option>
                </select>

            </div>

            {/* PRODUCT TABLE */}

            {loading ? (
                <p className="admin-products-message">
                    Loading products...
                </p>
            ) : error ? (
                <p className="admin-products-error">{error}</p>
            ) : products.length === 0 ? (
                <p className="admin-products-message">
                    No products found.
                </p>
            ) : filteredProducts.length === 0 ? (
                <p className="admin-products-message">
                    No matching products found.
                </p>
            ) : (
                <div className="admin-products-table-wrapper">

                    <table className="admin-products-table">

                        <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {currentProducts.map((product) => (
                            <tr key={product.id}>

                                <td>
                                    <div className="admin-product-info">

                                        {product.images?.[0]?.imageUrl ? (
                                            <img
                                                src={product.images[0].imageUrl}
                                                alt={product.name}
                                            />
                                        ) : (
                                            <div className="admin-product-placeholder">
                                                <Package size={22} />
                                            </div>
                                        )}

                                        <span>{product.name}</span>

                                    </div>
                                </td>

                                <td>{product.category}</td>

                                <td>
                                    ₹{Number(product.price).toLocaleString("en-IN")}
                                </td>

                                <td>{product.stock}</td>

                                <td>
                                    <span
                                        className={
                                            product.active
                                                ? "admin-status-active"
                                                : "admin-status-inactive"
                                        }
                                    >
                                        {product.active ? "Active" : "Inactive"}
                                    </span>
                                </td>

                                <td>
                                    <div className="admin-product-actions">

                                        <button
                                            type="button"
                                            title="Edit product"
                                            onClick={() =>
                                                handleEditProduct(product)
                                            }
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        <button
                                            type="button"
                                            title="Delete product"
                                            onClick={() =>
                                                handleDelete(product.id)
                                            }
                                        >
                                            <Trash2 size={17} />
                                        </button>

                                    </div>
                                </td>

                            </tr>
                        ))}
                        </tbody>

                    </table>
                </div>
            )}

            {/* PAGINATION */}

            {!loading &&
                !error &&
                filteredProducts.length > 0 && (
                    <div className="admin-pagination-section">

                        <p className="admin-pagination-info">
                            Showing {startIndex + 1}–
                            {Math.min(
                                startIndex + productsPerPage,
                                filteredProducts.length
                            )} of {filteredProducts.length} products
                        </p>

                        {totalPages > 1 && (
                            <div className="admin-pagination">

                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() =>
                                        setCurrentPage((page) => page - 1)
                                    }
                                >
                                    Previous
                                </button>

                                {Array.from(
                                    { length: totalPages },
                                    (_, index) => (
                                        <button
                                            type="button"
                                            key={index + 1}
                                            className={
                                                currentPage === index + 1
                                                    ? "active"
                                                    : ""
                                            }
                                            onClick={() =>
                                                setCurrentPage(index + 1)
                                            }
                                        >
                                            {index + 1}
                                        </button>
                                    )
                                )}

                                <button
                                    type="button"
                                    disabled={currentPage === totalPages}
                                    onClick={() =>
                                        setCurrentPage((page) => page + 1)
                                    }
                                >
                                    Next
                                </button>

                            </div>
                        )}

                    </div>
                )}

        </div>
    );
}

export default AdminProducts;