import { PAGINATION } from "@/lib/config";
import { parseAsInteger, parseAsString, parseAsStringLiteral } from "nuqs/server";

const SORT_BY_OPTIONS = ['updatedAt', 'createdAt', 'name'] as const;
const SORT_ORDER_OPTIONS = ['asc', 'desc'] as const;
const PROJECT_TYPE_OPTIONS = ['all', 'WebApp', 'Dashboard', 'LandingPage', 'Ecommerce', 'CMS', 'Mobile', 'API', 'Other'] as const;

export const projectsParams = {
    page : parseAsInteger
        .withDefault(PAGINATION.DEFAULT_PAGE)
        .withOptions({
            clearOnDefault : true
        }),
    pageSize : parseAsInteger
        .withDefault(PAGINATION.DEFAULT_PAGE_SIZE)
        .withOptions({
            clearOnDefault : true
        }),
    search : parseAsString
        .withDefault("")
        .withOptions({
            clearOnDefault : true
        }),
    type : parseAsStringLiteral(PROJECT_TYPE_OPTIONS)
        .withDefault("all")
        .withOptions({
            clearOnDefault : true
        }),
    sortBy : parseAsStringLiteral(SORT_BY_OPTIONS)
        .withDefault('updatedAt')
        .withOptions({
            clearOnDefault : true
        }),
    sortOrder : parseAsStringLiteral(SORT_ORDER_OPTIONS)
        .withDefault('desc')
        .withOptions({
            clearOnDefault : true
        }),
}