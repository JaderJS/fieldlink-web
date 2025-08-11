import { defineConfig } from '@kubb/core'
import { pluginOas } from '@kubb/plugin-oas'
import { pluginReactQuery } from '@kubb/plugin-react-query'
import { pluginTs } from '@kubb/plugin-ts'

/** @type {import('@kubb/core').UserConfig} */
export const config = {
    root: '.',
    input: {
        path: 'http://localhost:3333/docs/json',
    },
    output: {
        path: './src/gen',
        clean: true,
        defaultBanner: 'simple',
    },
    plugins: [
        pluginOas({ generators: [] }),
        pluginTs({
            output: {
                path: 'models',
                banner(oas) {
                    return `// version: ${oas.api.info.version}`
                },
            },
        }),
        pluginReactQuery({
            output: {
                path: './hooks'
            },
            group: {
                type: 'tag',
                name: ({ group }) => `${group}Hooks`
            },
            client: {
                baseURL: 'http://localhost:3333',
                importPath: '@kubb/plugin-client/clients/axios',
                dataReturnType: 'full'
            },
            mutation: {
                methods: ['post', 'put', 'delete']
            },
            infinite: {
                queryParam: 'next_page',
                initialPageParam: 0,
                cursorParam: 'nextCursor'
            },
            query: {
                methods: ['get'],
                importPath: "@tanstack/react-query"
            },
            suspense: {}
        })
        // pluginReactQuery({
        //     transformers: {
        //         name: (name, type) => {
        //             if (type === 'file' || type === 'function') {
        //                 return `${name}Hook`
        //             }
        //             return name
        //         },
        //     },
        //     output: {
        //         path: './hooks',
        //     },
        //     group: {
        //         type: 'path',
        //     },
        //     queryKey(props) {
        //         const keys = QueryKey.getTransformer(props)
        //         return ['"v5"', ...keys]
        //     },
        //     paramsType: 'inline',
        //     pathParamsType: 'object',
        //     suspense: {},
        //     override: [
        //         {
        //             type: 'operationId',
        //             pattern: 'findPetsByTags',
        //             options: {
        //                 client: {
        //                     dataReturnType: 'full',
        //                     importPath: '@kubb/plugin-client/clients/axios',
        //                 },
        //                 infinite: {
        //                     queryParam: 'pageSize',
        //                     initialPageParam: 0,
        //                     cursorParam: undefined,
        //                 },
        //             },
        //         },
        //         {
        //             type: 'operationId',
        //             pattern: 'getInventory',
        //             options: {
        //                 query: false,
        //             },
        //         },
        //         {
        //             type: 'operationId',
        //             pattern: 'updatePetWithForm',
        //             options: {
        //                 query: {
        //                     importPath: '@tanstack/react-query',
        //                     methods: ['post'],
        //                 },
        //                 mutation: {
        //                     importPath: '@tanstack/react-query',
        //                     methods: ['put', 'delete'],
        //                 },
        //                 pathParamsType: 'inline',
        //             },
        //         },
        //     ],
        // }),
    ],
}

export default defineConfig(config)
