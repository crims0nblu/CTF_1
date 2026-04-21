import Marketplace from '../models/Marketplace.js';
import User from '../models/User.js';

// Get all public products
export const getAllProducts = async (req, res) => {
  try {
    const { category, search, sortBy } = req.query;
    let query = { isPublic: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    let sort = { createdAt: -1 };
    if (sortBy === 'popular') sort = { 'stats.downloads': -1 };
    if (sortBy === 'rating') sort = { rating: -1 };
    if (sortBy === 'price-low') sort = { price: 1 };
    if (sortBy === 'price-high') sort = { price: -1 };

    const products = await Marketplace.find(query)
      .populate('creator', 'username avatar')
      .sort(sort);

    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products', error: error.message });
  }
};

// Get single product
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Marketplace.findById(id)
      .populate('creator', 'username avatar email')
      .populate('ratings.user', 'username avatar');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching product', error: error.message });
  }
};

// Create product (user uploads their design)
export const createProduct = async (req, res) => {
  try {
    const { name, description, modelUrl, price, isRemixable, category, tags, thumbnail } = req.body;

    if (!name || !modelUrl) {
      return res.status(400).json({ message: 'Name and model URL are required' });
    }

    const product = await Marketplace.create({
      name,
      description,
      creator: req.user._id,
      modelUrl,
      price: price || 0,
      isRemixable: isRemixable !== false,
      category: category || 'Accessories',
      tags: tags || [],
      thumbnail: thumbnail || '',
      isPublic: true
    });

    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Error creating product', error: error.message });
  }
};

// Update product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, isRemixable, category, tags } = req.body;

    const product = await Marketplace.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    Object.assign(product, { name, description, price, isRemixable, category, tags });
    await product.save();

    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Error updating product', error: error.message });
  }
};

// Delete product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Marketplace.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this product' });
    }

    await Marketplace.findByIdAndDelete(id);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting product', error: error.message });
  }
};

// Like/Unlike product
export const toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Marketplace.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const alreadyLiked = product.likes.includes(req.user._id);
    if (alreadyLiked) {
      product.likes = product.likes.filter(uid => uid.toString() !== req.user._id.toString());
      product.stats.likes = Math.max(0, product.stats.likes - 1);
    } else {
      product.likes.push(req.user._id);
      product.stats.likes = product.likes.length;
    }

    await product.save();
    res.json({ liked: !alreadyLiked, product });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling like', error: error.message });
  }
};

// Download/Purchase product
export const downloadProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Marketplace.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const hasDownloaded = product.downloads.includes(req.user._id);
    if (!hasDownloaded) {
      product.downloads.push(req.user._id);
      product.stats.downloads = product.downloads.length;
      await product.save();
    }

    // Return download URL
    res.json({ downloadUrl: product.modelUrl, message: 'Download started' });
  } catch (error) {
    res.status(500).json({ message: 'Error downloading product', error: error.message });
  }
};

// Add review/rating
export const addReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, review } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const product = await Marketplace.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user already reviewed
    const existingReview = product.ratings.find(r => r.user.toString() === req.user._id.toString());
    if (existingReview) {
      existingReview.rating = rating;
      existingReview.review = review || '';
    } else {
      product.ratings.push({
        user: req.user._id,
        rating,
        review: review || ''
      });
    }

    await product.save();
    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Error adding review', error: error.message });
  }
};

// Get creator's products
export const getCreatorProducts = async (req, res) => {
  try {
    const { creatorId } = req.params;
    const products = await Marketplace.find({ creator: creatorId, isPublic: true })
      .populate('creator', 'username avatar');

    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching creator products', error: error.message });
  }
};

// Publish project to marketplace (with file upload)
export const publishProject = async (req, res) => {
  try {
    const { name, description, price, category, tags, thumbnail } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Model file is required' });
    }

    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const parsedPrice = Number(price || 0);
    const normalizedTags = Array.isArray(tags)
      ? tags.map(tag => String(tag).trim()).filter(Boolean)
      : typeof tags === 'string'
      ? tags.split(',').map(tag => tag.trim()).filter(Boolean)
      : [];

    // Create the model URL from the uploaded file
    const modelUrl = `/uploads/models/${req.file.filename}`;

    const product = await Marketplace.create({
      name,
      description: description || '',
      creator: req.user._id,
      modelUrl,
      thumbnail: thumbnail || '',
      price: isNaN(parsedPrice) ? 0 : parsedPrice,
      isRemixable: true,
      isPublic: true,
      category: category || 'Accessories',
      tags: normalizedTags,
    });

    // Populate creator info for the response
    await product.populate('creator', 'username avatar');

    res.status(201).json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Error publishing project', error: error.message });
  }
};

// Get user's published products
export const getMyPublishedProducts = async (req, res) => {
  try {
    const products = await Marketplace.find({ creator: req.user._id, isPublic: true })
      .populate('creator', 'username avatar')
      .sort({ createdAt: -1 });

    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching published products', error: error.message });
  }
};
