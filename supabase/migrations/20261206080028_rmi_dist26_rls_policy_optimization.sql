begin;
drop policy if exists "categories_public_read" on public.categories;
drop policy if exists "categories_admin_read_all" on public.categories;
drop policy if exists "categories_authenticated_read" on public.categories;
create policy "categories_public_read" on public.categories for select to anon using (is_active = true);
create policy "categories_authenticated_read" on public.categories for select to authenticated using (is_active = true or (select private.is_admin()));

drop policy if exists "products_public_read" on public.products;
drop policy if exists "products_admin_all" on public.products;
drop policy if exists "products_authenticated_read" on public.products;
create policy "products_public_read" on public.products for select to anon using (is_active = true);
create policy "products_authenticated_read" on public.products for select to authenticated using (is_active = true or (select private.is_admin()));
drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert" on public.products for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update" on public.products for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete" on public.products for delete to authenticated using ((select private.is_admin()));

drop policy if exists "ads_public_read" on public.ad_placements;
drop policy if exists "ads_admin_all" on public.ad_placements;
drop policy if exists "ads_authenticated_read" on public.ad_placements;
create policy "ads_public_read" on public.ad_placements for select to anon using (
 is_active = true and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())
);
create policy "ads_authenticated_read" on public.ad_placements for select to authenticated using (
 (is_active = true and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()))
 or (select private.is_admin())
);
drop policy if exists "ads_admin_insert" on public.ad_placements;
create policy "ads_admin_insert" on public.ad_placements for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "ads_admin_update" on public.ad_placements;
create policy "ads_admin_update" on public.ad_placements for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "ads_admin_delete" on public.ad_placements;
create policy "ads_admin_delete" on public.ad_placements for delete to authenticated using ((select private.is_admin()));

drop policy if exists "orders_customer_read_own" on public.orders;
drop policy if exists "orders_admin_all" on public.orders;
drop policy if exists "orders_read_own_or_admin" on public.orders;
create policy "orders_read_own_or_admin" on public.orders for select to authenticated using (
 (select auth.uid()) = customer_id or (select private.is_admin())
);
drop policy if exists "orders_admin_insert" on public.orders;
create policy "orders_admin_insert" on public.orders for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update" on public.orders for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "orders_admin_delete" on public.orders;
create policy "orders_admin_delete" on public.orders for delete to authenticated using ((select private.is_admin()));

drop policy if exists "order_items_customer_read_own" on public.order_items;
drop policy if exists "order_items_admin_all" on public.order_items;
drop policy if exists "order_items_read_own_or_admin" on public.order_items;
create policy "order_items_read_own_or_admin" on public.order_items for select to authenticated using (
 exists (select 1 from public.orders o where o.id = order_items.order_id
 and (o.customer_id = (select auth.uid()) or (select private.is_admin())))
);
drop policy if exists "order_items_admin_insert" on public.order_items;
create policy "order_items_admin_insert" on public.order_items for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "order_items_admin_update" on public.order_items;
create policy "order_items_admin_update" on public.order_items for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "order_items_admin_delete" on public.order_items;
create policy "order_items_admin_delete" on public.order_items for delete to authenticated using ((select private.is_admin()));
commit;