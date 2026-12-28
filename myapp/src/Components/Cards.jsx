import React from "react";
import { ProductCard } from "./StorefrontExtras";

export default function Cards({ data }) {
  return <ProductCard data={data} variant="collection" />;
}
