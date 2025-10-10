'use client'

import { KEYS } from "@/core/keys"
import { Property } from "@/features/properties/types"
import { useQuery } from "@tanstack/react-query"
import { getProperty } from "../services/property.crud"

type IUseProperty = {
    property: Pick<Property, "id">
}

export const useProperty = ({ property }: IUseProperty) => {
    return useQuery({
        queryKey: KEYS.property.getById(property.id),
        queryFn: getProperty,
        select: data => data.property
    })
}