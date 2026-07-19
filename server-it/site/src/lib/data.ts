import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve(process.cwd(), '../data');

function readJSON<T>(relativePath: string): T {
  const raw = fs.readFileSync(path.join(dataDir, relativePath), 'utf-8');
  return JSON.parse(raw);
}

export interface Category {
  name: string;
  url: string;
}

export interface CategoryDetail {
  url: string;
  slug: string;
  title: string;
  description: string;
  breadcrumbs: string[];
  subcategories: { name: string; url: string }[];
  productCount: number;
}

export interface Product {
  url: string;
  slug: string;
  title: string;
  articul: string;
  manufacturer: string;
  category: string;
  description: string;
  detailText: string;
  specs: Record<string, string>;
  images: string[];
  mainImage: string;
  inStock: boolean;
  breadcrumbs: string[];
  relatedProducts: string[];
}

export interface Manufacturer {
  name: string;
  url: string;
  slug: string;
  image: string | null;
  description: string;
  subcategories: { name: string; url: string }[];
}

export function getCategories(): Category[] {
  return readJSON<Category[]>('categories/main-categories.json');
}

export function getCategoryDetails(): CategoryDetail[] {
  return readJSON<CategoryDetail[]>('categories/category-details.json');
}

export function getManufacturers(): Manufacturer[] {
  return readJSON<Manufacturer[]>('manufacturers/manufacturers.json');
}

export function getAllProducts(): Product[] {
  const productsDir = path.join(dataDir, 'products');
  const files = fs.readdirSync(productsDir)
    .filter(f => f.startsWith('products_batch_') && f.endsWith('.json'))
    .sort();

  const allProducts: Product[] = [];
  for (const file of files) {
    const batch = readJSON<Product[]>(`products/${file}`);
    allProducts.push(...batch);
  }
  return allProducts;
}

export function getProductsBatch(batchIndex: number): Product[] {
  const padded = String(batchIndex).padStart(6, '0');
  const filePath = `products/products_batch_${padded}.json`;
  try {
    return readJSON<Product[]>(filePath);
  } catch {
    return [];
  }
}

export function getSampleProducts(count = 50): Product[] {
  const first = getProductsBatch(0);
  return first.slice(0, count);
}

export function getCategorySlug(url: string): string {
  const match = url.match(/catalog-servernogo-oborudovaniya\/([^/]+)/);
  return match ? match[1] : '';
}

