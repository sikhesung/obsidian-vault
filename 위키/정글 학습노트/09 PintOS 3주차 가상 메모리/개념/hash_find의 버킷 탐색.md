# hash_find의 버킷 탐색

[[09 PintOS 3주차 가상 메모리 학습 지도|주차 학습 지도]]

**`find_elem`**

```c
static struct hash_elem *
find_elem (struct hash *h, struct list *bucket, struct hash_elem *e) {
	struct list_elem *i;

	for (i = list_begin (bucket); i != list_end (bucket); i = list_next (i)) {
		struct hash_elem *hi = list_elem_to_hash_elem (i);
		if (!h->less (hi, e, h->aux) && !h->less (e, hi, h->aux))
			return hi;
	}
	return NULL;
}
```

**`list_elem_to_hash_elem`**

list elem의 값을 hash elem값으로 만든다

**`list_entry`**

`struct`타입과 `uint8_t` 타입과 `LIST_ELEM`의 다음값에 오프셋의 struct,맴버의 다음값을 뺀다

엔트리의 크기를 구하기 위해서 나머지 값을 뺀다?

**`offsetof`**

`__builtin_offsetof` strcut타입의 바이트값을 구한다
`__builtin_offsetof`는 내장함수

**`find_bucket`**

```c
static struct list *
find_bucket (struct hash *h, struct hash_elem *e) {
	size_t bucket_idx = h->hash (e, h->aux) & (h->bucket_cnt - 1);
	return &h->buckets[bucket_idx];
}
```

find_bucket = 해쉬에 버킷 내부에 `bucket_idx`를 넣기
bucket_idx = 헤쉬 내부에 aux와 지금 버킷에 - 1 한 위치에 값을 가져온다 그리고 버킷안에 `bucket_idx` 를 넣는다

예측: 헤쉬 내부에서 원하는 요소를 찾고  그 요소에 바이트 수까지 찾을수있는 함수로 예측

1. 바이트 수를 구하는 함수가 있는데 바이트 수는 왜 구하는건지(왜 엔트리만 구하는건지) 만약 구하려는 바이트수가 엔트리의 바이트수가 아니라면?
1-1 만약 바이트수를 구하는게 아니라면 왜 내장함수로 바이트수를 구하는 함수를 쓴건지

---
원래 노션 위치 · 크래프톤 정글 정리 / PintOS week 3/1. basic/05_hash_list_functions/hash_find
