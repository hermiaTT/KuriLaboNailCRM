alter table nail_set
    add column standalone_price numeric(10, 2);

alter table nail_set
    add constraint ck_nail_set_standalone_price_non_negative
        check (standalone_price is null or standalone_price >= 0);
