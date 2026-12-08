# Docs 작성 가이드

`/docs` 페이지는 이 폴더의 파일을 **실행 중에 불러옵니다.** 새 글을 추가할 때 코드를 고칠 필요가 없습니다.

## 새 글 추가하기

1. `_template.md`를 복사해 `my-new-paper.md`(한국어)와 `my-new-paper.en.md`(영어)로 본문을 씁니다 (마크다운, 표·코드 블록 지원).
2. `index.json`에 항목을 하나 추가합니다.

```json
{
  "slug": "my-new-paper",
  "type": "paper",
  "status": "published",
  "date": "2026-10-01",
  "project": "01",
  "title": "English title",
  "titleKo": "한국어 제목",
  "summary": "One-line summary",
  "summaryKo": "한 줄 요약",
  "tags": ["Tag A", "Tag B"],
  "file": "my-new-paper.md",
  "fileEn": "my-new-paper.en.md",
  "attachments": [
    { "label": "PDF", "href": "/content/files/my-new-paper.pdf" },
    { "label": "DOI", "href": "https://doi.org/..." }
  ]
}
```

| 필드 | 설명 |
|---|---|
| `type` | `paper`(논문) · `research`(연구 노트) · `benchmark`(벤치마크) · `report`(보고서) · `note`(메모) |
| `status` | `published`는 목록에 보이고, `draft`는 "초안" 표시와 함께 보입니다. 숨기려면 `hidden` |
| `file` / `fileEn` | 한국어 본문 / 영어 본문 파일. 사이트가 영어일 때는 `fileEn`을, 한국어일 때는 `file`을 불러옵니다. 한쪽만 있으면 그 파일을 보여 주고 "번역 없음" 안내를 붙입니다 |
| `project` | 연결할 프로젝트 번호 (`projects.json`의 `id`). 없으면 생략 |
| `attachments` | PDF 등 첨부. PDF 파일은 `public/content/files/`에 넣으면 `/content/files/파일명`으로 열립니다 |

3. 개발 서버라면 새로고침, 배포 환경이라면 다시 배포하면 반영됩니다.
