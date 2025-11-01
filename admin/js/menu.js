$(function(){

	/*---------------Kéo thả menu-----------------*/
	$(".item_menu .menu_list>ol").sortable({
		group: 'nested',
		handle: ".move",
		animation: 150,
		multiDrag: true, // Enable multi-drag
		selectedClass: 'selected', // The class applied to the selected items
		forcePlaceholderSize: true,
		/*
		 * Kiểm tra xem phần tử đang kéo có đến vị trí hợp lý hay không
		 * Nếu nó là danh mục cha và được kéo vào làm danh mục con của 1 danh mục khác thì trả về False
		 */
		isValidTarget: function ($item, container) {
			if ($item.find("ol").length > 0 && container.el.parents("ol").length > 0) {
				$item.attr("style", "").removeClass("dragged");
				return false;
			}

			return true;
		},
		onDrop: function ($item, container, _super) {
			/*
			 * Nếu đích đến trả về True thì mới cập nhật dữ liệu cho menu mới
			 */
			if (this.isValidTarget($item, container)) {
				var menu_arr = []; //Mảng id các menu con của danh mục $item
				ol_tag = $item.parent(); //Thẻ ol là cha trực tiếp
				ol_tag.children().each(function() {
					menu_arr[menu_arr.length] = $(this).data("key"); //Lấy tất cả data-key của thẻ li là con của thẻ ol
				});

				parent_id = ol_tag.parent().data("key");
				if (!parent_id)	//Kiểm tra xem thẻ ol có phải submenu không
					parent_id = 0;
				item_id = $item.data("key"); //Lấy data-key của thẻ li đang được thao tác
				url_sort = ol_tag.parents('.item_menu').data("sort"); //Lấy data-key của thẻ li đang được thao tác

				$.ajax({
					method: "GET",
					url: url_sort,
					data: {ids_str: menu_arr.join(), parent_id: parent_id, item_id:item_id},
					async: false,
					success: function(data) {}
				});
			}

			_super($item, container);
		}
	});

	/*------------Xóa menu----------------*/
	$(".delete_item_menu").click(function(e) {
		e.preventDefault();

		if (confirm("Bạn chắc chắn muốn xóa mục này ?")) {
			var that = $(this),
				li_item = that.closest("li li");

			if (li_item.length == 0) {
				li_item = that.closest("li");
			}

		    $.ajax({
		    	url: that.attr("href"),
		        type: "POST",
		        success: function(data){
		        	if (data.status) {
		        		li_item.remove();
		        	} else {
		        		if (data.message) {
		        			alert(data.message);
		        		}
		        	}
		        }
		    });
		}

	});

	$(".hide_submenu").click(function(e) {
		e.preventDefault();
		var that = $(e.target);
		that.parents('.item_menu').find('ol ol').toggle();
	});

});
