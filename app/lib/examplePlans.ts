export const EXAMPLE_POSTGRES_PLAN = `Nested Loop  (cost=0.85..16.92 rows=1 width=96) (actual time=0.045..12.678 rows=500 loops=1)
  ->  Seq Scan on orders  (cost=0.00..18584.00 rows=49821 width=48) (actual time=0.012..45.678 rows=49821 loops=1)
        Filter: (customer_id = 5)
  ->  Index Scan using customers_pkey on customers  (cost=0.43..0.85 rows=1 width=48) (actual time=0.005..0.006 rows=1 loops=49821)
        Index Cond: (id = orders.customer_id)
Planning Time: 0.234 ms
Execution Time: 13.012 ms
`;

export const EXAMPLE_SQLITE_PLAN = `QUERY PLAN
|--SCAN TABLE orders
\`--SEARCH TABLE customers USING INTEGER PRIMARY KEY (rowid=?)
`;
