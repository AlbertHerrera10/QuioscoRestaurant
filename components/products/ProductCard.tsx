import { Product } from "@/src/generated/prisma/client"
import { formatCurrency } from "@/src/utils"
import Image from "next/image"
import AddProductButton from "./AddProductButton"



type ProductCardProps = {
    product: Product
    
}




export default function ProductCard({product} : ProductCardProps) {
  // Handle both old format (just filename) and new format (full path)
  const imageSrc = product.image.startsWith('/') 
    ? product.image 
    : `/products/${product.image}.jpg`
    
  return (
    <div className="border bg-white">

        <Image
            width={400}
            height={500}
            src={imageSrc}
            alt={`Imagen platillo ${product.name}`}
            quality={75}
        />

        <div className="p-5">
            <h3 className="text-2xl font-bold">{product.name}</h3>
            <p className="mt-5 font-black text-4xl text-amber-500">
                { formatCurrency(product.price) }
            </p>
            <AddProductButton
                product={product}
            />
        </div>
        
    </div>
  )
}
