"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import Link from "next/link";
import Header from "./Header";
import DateCard from "./DateCard";
import Pagination from "./ArchivePagination";
import VideoModal, { CenteredDialog } from "./VideoModal";

const filters = [
  { value: "", label: "전체" },
  { value: "penta", label: "펜타킬", keyword: "펜타", color: "pink" },
  { value: "quadra", label: "쿼드라킬", keyword: "쿼드라", color: "blue" }
];

export default function Archive({ playlists, offline }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [video, setVideo] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [size, setSize] = useState(5);
  const input = useRef(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("lolmadmovie-page-size"));
      if ([5, 10, 20].includes(saved)) setSize(saved);
    } catch {}
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get("q") ?? "");
    const category = params.get("filter") ?? "";
    setFilter(filters.some(item => item.value === category) ? category : "");
    const requestedPage = Number(params.get("page"));
    setPage(Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1);
  }, []);

  const keyword = filters.find(item => item.value === filter)?.keyword ?? "";
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return playlists.map(group => ({
      ...group,
      video: group.video.filter(item =>
        item.title.toLowerCase().includes(search) && item.title.includes(keyword)
      )
    })).filter(group => group.video.length);
  }, [playlists, query, keyword]);
  const total = Math.ceil(filtered.length / size);
  const currentPage = Math.min(page, total || 1);
  const count = filtered.reduce((sum, group) => sum + group.video.length, 0);

  function updateLocation(nextQuery, nextFilter, nextPage) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries({
      q: nextQuery.trim(),
      filter: nextFilter,
      page: nextPage > 1 ? String(nextPage) : ""
    })) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, "", url);
  }

  function changeSearch(nextQuery, nextFilter) {
    setQuery(nextQuery);
    setFilter(nextFilter);
    setPage(1);
    updateLocation(nextQuery, nextFilter, 1);
  }

  function closeModal() {
    setVideo(null);
    setSettingsOpen(false);
    requestAnimationFrame(() => (lastFocus.current ?? input.current)?.focus({ preventScroll: true }));
  }

  function selectVideo(item) {
    lastFocus.current = document.activeElement;
    setVideo(item);
  }

  function changePage(number) {
    setPage(number);
    updateLocation(query, filter, number);
    input.current?.scrollIntoView?.({ block: "center" });
  }

  return (
    <div className="archive-shell">
      <Header
        onSearch={() => input.current?.focus()}
        onSettings={() => {
          lastFocus.current = document.activeElement;
          setSettingsOpen(true);
        }}
      />
      <main className="archive-main">
        <section className="archive-content" aria-label="날짜별 영상 아카이브">
          <div className="search-field" role="search">
            <Search size={18} aria-hidden="true" />
            <input
              ref={input}
              value={query}
              onChange={event => changeSearch(event.target.value, filter)}
              placeholder="챔피언, 영상 제목 검색"
              aria-label="영상 제목 검색"
            />
            {query && (
              <button className="icon-button" onClick={() => {
                changeSearch("", filter);
                input.current?.focus();
              }} aria-label="검색어 지우기">
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="list-toolbar">
            <div className="filter-tabs" role="group" aria-label="영상 종류">
              {filters.map(item => (
                <button
                  key={item.value}
                  aria-pressed={filter === item.value}
                  className={filter === item.value ? "selected" : ""}
                  onClick={() => changeSearch(query, item.value)}
                >
                  {item.color && <span className={`filter-dot ${item.color}`} aria-hidden="true" />}
                  {item.label}
                </button>
              ))}
            </div>
            <span className="archive-total" role="status">영상 {count.toLocaleString()}개</span>
          </div>
          {offline && <p className="archive-notice">저장된 영상만 표시 중</p>}
          <div className="date-list">
            {filtered.slice((currentPage - 1) * size, currentPage * size).map(group => (
              <DateCard key={group.date} playlist={group} onSelect={selectVideo} />
            ))}
          </div>
          {!filtered.length && (
            <div className="empty-state">
              <Search size={28} aria-hidden="true" />
              <h2>검색 결과 없음</h2>
              <button onClick={() => changeSearch("", "")}>전체 보기</button>
            </div>
          )}
          <Pagination page={currentPage} total={total} onChange={changePage} />
        </section>
      </main>
      <VideoModal video={video} onClose={closeModal} />
      <CenteredDialog open={settingsOpen} onClose={closeModal} title="아카이브 설정" className="settings-modal">
        <label className="setting-row" htmlFor="page-size">
          페이지당 날짜 수
          <select id="page-size" value={size} onChange={event => {
            const value = Number(event.target.value);
            setSize(value);
            setPage(1);
            updateLocation(query, filter, 1);
            try {
              localStorage.setItem("lolmadmovie-page-size", String(value));
            } catch {}
          }}>
            {[5, 10, 20].map(value => <option key={value} value={value}>{value}개</option>)}
          </select>
        </label>
        <Link className="settings-link" href="/welcome">시작 화면 보기 <ArrowUpRight size={16} /></Link>
        <Link className="settings-link" href="/upload">영상 등록 <ArrowUpRight size={16} /></Link>
      </CenteredDialog>
    </div>
  );
}
