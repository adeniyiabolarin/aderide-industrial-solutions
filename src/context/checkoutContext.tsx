"use client";
import { CartItem } from "@/types/cart";

import {
    createContext,
    useContext,
    useState,
    ReactNode,
} from "react";

import { CheckoutData } from "@/types/checkout";

interface CheckoutContextType {

    orderNumber: number;
    setOrderNumber: (number: number) => void;
    checkoutData: CheckoutData;

    setCheckoutData: (
        data: CheckoutData
    ) => void;

    orderItems: CartItem[];

    setOrderItems: (
        items: CartItem[]
    ) => void;
}

 

const CheckoutContext =
    createContext<
        CheckoutContextType | undefined
    >(undefined);


export function CheckoutProvider({children,}: 
        {children: ReactNode;}) {
        const [
            checkoutData,
            setCheckoutData,
        ] = useState<CheckoutData>({
            name: "",
            email: "",
            phone: "",
            address: "",
        });

        const [
            orderItems,
            setOrderItems,
        ] = useState<CartItem[]>([]); 
        
        const [
  orderNumber,
  setOrderNumber,
] = useState(0);

        return (
            <CheckoutContext.Provider
                value={{
                    checkoutData,
                    setCheckoutData,
                    orderItems,
                    setOrderItems, 
                    orderNumber,
                    setOrderNumber,
                }}
            >
                {children}
            </CheckoutContext.Provider>
        );
}
export function useCheckout() {
    const context =
        useContext(CheckoutContext);

    if (!context) {
        throw new Error(
            "useCheckout must be used inside CheckoutProvider"
        );
    }

    return context;
}

