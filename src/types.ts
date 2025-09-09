export type SortSpec = { column: string; sequence: 'Ascending' | 'Descending' };
export type DataRequest = {
sort?: SortSpec[];
limit?: number; // 0..10000
skip?: number;
};