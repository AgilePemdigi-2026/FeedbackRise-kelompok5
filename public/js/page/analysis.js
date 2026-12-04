/******/ (() => { // webpackBootstrap
var __webpack_exports__ = {};
/*!***************************************!*\
  !*** ./resources/js/page/analysis.js ***!
  \***************************************/
document.addEventListener('DOMContentLoaded', function () {
  var status = document.getElementById('analysisStatus');
  var details = document.getElementById('analysisDetails');
  var empty = document.getElementById('analysisEmpty');
  var savedData = sessionStorage.getItem('feedbackriseAnalysis');
  if (!savedData) {
    status.hidden = false;
    status.textContent = 'Belum ada hasil analisis. Silakan kembali ke Home dan lakukan analisis terlebih dahulu.';
    status.classList.add('is-error');
    empty.hidden = false;
    return;
  }
  try {
    var _data$total_issues;
    var data = JSON.parse(savedData);
    var analysis = data.analysis;
    if (!analysis || !Array.isArray(analysis.recommendations)) {
      throw new Error('Data hasil analisis tidak lengkap.');
    }
    var recommendations = analysis.recommendations.slice(0, 3);

    // Top Priority Issue
    var topIssue = recommendations[0];
    document.getElementById('topIssueTitle').textContent = (topIssue === null || topIssue === void 0 ? void 0 : topIssue.category) || '-';
    document.getElementById('topIssueSummary').textContent = (topIssue === null || topIssue === void 0 ? void 0 : topIssue.summary) || '-';
    document.getElementById('totalFeedback').textContent = ((_data$total_issues = data.total_issues) !== null && _data$total_issues !== void 0 ? _data$total_issues : 0) + ' Feedback';

    // Top 3 Recommendations
    var topContainer = document.getElementById('topRecommendations');
    topContainer.replaceChildren();
    recommendations.forEach(function (item, index) {
      var _item$rank, _item$issue_count;
      var card = document.createElement('article');
      card.className = 'top-recommendation-card';
      var badge = document.createElement('span');
      badge.className = 'priority-badge';
      badge.textContent = 'Priority ' + ((_item$rank = item.rank) !== null && _item$rank !== void 0 ? _item$rank : index + 1);
      card.appendChild(badge);
      var title = document.createElement('h3');
      title.textContent = item.category || 'Issue category';
      card.appendChild(title);
      var count = document.createElement('p');
      count.textContent = ((_item$issue_count = item.issue_count) !== null && _item$issue_count !== void 0 ? _item$issue_count : 0) + ' Feedback';
      card.appendChild(count);
      var summary = document.createElement('p');
      summary.textContent = item.summary || '-';
      card.appendChild(summary);
      var label = document.createElement('p');
      label.className = 'recommendation-label';
      label.textContent = 'Recommendations';
      card.appendChild(label);
      var recommendation = document.createElement('p');
      recommendation.textContent = item.recommendation || '-';
      card.appendChild(recommendation);
      topContainer.appendChild(card);
    });

    // Detail Table
    var tableBody = document.getElementById('detailTableBody');
    tableBody.replaceChildren();
    recommendations.forEach(function (item) {
      var row = document.createElement('tr');
      var issueCell = document.createElement('td');
      issueCell.textContent = item.category || '-';
      var summaryCell = document.createElement('td');
      summaryCell.textContent = item.summary || '-';
      var recommendationCell = document.createElement('td');
      recommendationCell.textContent = item.recommendation || '-';
      row.appendChild(issueCell);
      row.appendChild(summaryCell);
      row.appendChild(recommendationCell);
      tableBody.appendChild(row);
    });

    // Tampilkan hasil
    details.hidden = false;
    empty.hidden = true;
    status.hidden = true;
  } catch (error) {
    console.error('Analysis display error:', error);
    status.hidden = false;
    status.classList.add('is-error');
    status.textContent = error.message || 'Terjadi kesalahan saat menampilkan hasil analisis.';
  }
});
/******/ })()
;